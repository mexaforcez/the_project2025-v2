import React, { useState, useCallback, useMemo } from 'react';
import '../styles/ReportForm.css';
import Stepper from '../components/Stepper';
import { uploadCaseJson, generateCaseFiles } from '../services/auth';

// --- Sub-components ---
const PersonInputRow = React.memo(({ label, person, onUpdate, titleOptions }: any) => (
    <div className="person-row">
        <div className="person-label">{label}</div>
        <div className="person-fields">
            <div className="form-group person-title">
                <label>คำนำหน้า</label>
                <div className="select-wrapper">
                    <select value={person.title} onChange={(e) => onUpdate('title', e.target.value)}>
                        <option value="" disabled>ระบุ</option>
                        {titleOptions.map((title: string) => (
                            <option key={title} value={title}>{title}</option>
                        ))}
                    </select>
                </div>
            </div>
            <div className="form-group person-name">
                <label>ชื่อ</label>
                <input type="text" value={person.firstName} onChange={(e) => onUpdate('firstName', e.target.value)} placeholder="ชื่อ" />
            </div>
            <div className="form-group person-surname">
                <label>นามสกุล</label>
                <input type="text" value={person.lastName} onChange={(e) => onUpdate('lastName', e.target.value)} placeholder="นามสกุล" />
            </div>
        </div>
    </div>
));

const StepContentBox = ({ title, placeholder, value, onChange, tall }: any) => (
    <div className={`details-section animate-fade-in${tall ? ' step-fact-summary' : ''}`}>
        <div className="info-box">
            <h2 className="section-title">{title}</h2>
            <textarea rows={tall ? 16 : 8} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}></textarea>
        </div>
    </div>
);

const ReportForm = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [casetype, setCasetype] = useState('');
    const [fact_summary, setFact_summary] = useState('');
    const [legal_basis, setLegal_basis] = useState('');
    const [prosecutor_opinion, setProsecutor_opinion] = useState('');
    const [victim, setVictim] = useState({ title: '', firstName: '', lastName: '' });
    const [suspect, setSuspect] = useState({ title: '', firstName: '', lastName: '' });
    const [incidentDate, setIncidentDate] = useState('');
    const [incidentTime, setIncidentTime] = useState('');

    // ควบคุม Popup และ Loading
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const titleOptions = useMemo(() => ['นาย', 'นาง', 'นางสาว'], []);
    const steps = useMemo(() => [{ label: 'ข้อเท็จจริง' }, { label: 'สรุปข้อเท็จจริง' }, { label: 'ข้อกฎหมาย' }, { label: 'ข้อคิดเห็น' }], []);

    const updatePerson = useCallback((type: 'victim' | 'suspect', field: string, value: string) => {
        if (type === 'victim') setVictim(prev => ({ ...prev, [field]: value }));
        else setSuspect(prev => ({ ...prev, [field]: value }));
    }, []);

    const isStepValid = () => {
        if (currentStep === 1) return suspect.title && suspect.firstName && suspect.lastName && incidentDate && incidentTime && casetype;
        if (currentStep === 2) return fact_summary.trim().length > 0;
        if (currentStep === 3) return legal_basis.trim().length > 0;
        if (currentStep === 4) return prosecutor_opinion.trim().length > 0;
        return false;
    };

    // --- ส่วนที่แก้ไข: เชื่อมต่อ API บันทึกและสร้างไฟล์ ---
    const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    
    // เตรียมข้อมูล Payload
    const formData = {
        victim_name: `${victim.title}${victim.firstName} ${victim.lastName}`.trim(),
        suspect_name: `${suspect.title}${suspect.firstName} ${suspect.lastName}`,
        event_date: `${incidentDate} เวลา ${incidentTime} น.`,
        fact_summary,
        legal_basis,
        prosecutor_opinion,
        casetype,
        case_category: selectedCategory === 'criminal' ? 'คดีอาญา' : selectedCategory
    };

    try {
        // 1. บันทึกข้อมูล JSON เข้าสู่ระบบ
        const savedResult = await uploadCaseJson(formData);
        
        // ดึง ID ออกมา (เผื่อกรณี Backend ส่งชื่อฟิลด์ต่างกัน)
        const actualId = savedResult?.id || savedResult?.case_id;

        if (actualId) {
            // 2. สั่ง Generate ไฟล์ .docx ในระบบ
            await generateCaseFiles(actualId);
            
            // 3. แสดง Alert แจ้งเตือนว่าสร้างเสร็จแล้ว
            alert("สร้างเอกสารสำเร็จเรียบร้อยแล้วค่ะ");

            // 4. หลังจากกด OK ใน Alert (Code จะหยุดรอที่ alert) 
            // ให้เด้งไปหน้าจัดการเอกสารทันที
            setIsPreviewOpen(false);
            window.location.href = "/manage"; 
        } else {
            throw new Error("บันทึกสำเร็จแต่ไม่ได้รับรหัสคดี");
        }
    } catch (error: any) {
        console.error("Submit Error:", error);
        alert(error.message || "เกิดข้อผิดพลาดในการเชื่อมต่อระบบ");
    } finally {
        setIsSubmitting(false);
    }
};

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <div className="details-section animate-fade-in">
                        <PersonInputRow label="ผู้เสียหาย" person={victim} titleOptions={titleOptions} onUpdate={(f: string, val: string) => updatePerson('victim', f, val)} />
                        <hr className="divider-dashed" />
                        <PersonInputRow label="ผู้ต้องหา" person={suspect} titleOptions={titleOptions} onUpdate={(f: string, val: string) => updatePerson('suspect', f, val)} />
                        <div className="form-grid-three">
                            <div className="form-group">
                                <label>วันที่เกิดเหตุ</label>
                                <input type="date" value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label>เวลาเกิดเหตุ</label>
                                <input type="time" value={incidentTime} onChange={(e) => setIncidentTime(e.target.value)} />
                            </div>
                        </div>
                    </div>
                );
            case 2: return <StepContentBox title="สรุปข้อเท็จจริง" placeholder="พิมพ์ข้อเท็จจริง..." value={fact_summary} onChange={setFact_summary} tall />;
            case 3: return <StepContentBox title="ข้อกฎหมาย" placeholder="ระบุตัวบทกฎหมาย..." value={legal_basis} onChange={setLegal_basis} />;
            case 4: return <StepContentBox title="ความเห็นพนักงานอัยการ" placeholder="ระบุความเห็น..." value={prosecutor_opinion} onChange={setProsecutor_opinion} />;
            default: return null;
        }
    };

    return (
        <div className="report-form-container">
            <h1 className="form-title">แบบฟอร์มความเห็นเจ้าพนักงานอัยการ (อ.ก.4)</h1>
            <div className="form-content">
                <div className="form-group select-550">
                    <label>หมวดหมู่คดี</label>
                    <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                        <option value="" disabled>เลือกหมวดหมู่</option>
                        <option value="criminal">คดีอาญา</option>
                    </select>
                </div>
                {selectedCategory && (
                    <div className="form-group select-550">
                        <label>ประเภทคดี</label>
                        <select value={casetype} onChange={(e) => setCasetype(e.target.value)}>
                            <option value="" disabled>เลือกประเภทคดี</option>
                            {['ทำร้ายร่างกาย', 'ฆาตกรรม', 'ยาเสพติด'].map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                )}
                {casetype && (
                    <>
                        <Stepper currentStep={currentStep} steps={steps} />
                        {renderStepContent()}
                        <div className="form-actions">
                            <button type="button" className="btn btn-cancel" onClick={() => currentStep > 1 ? setCurrentStep(currentStep-1) : setCasetype('')}>
                                {currentStep > 1 ? 'ย้อนกลับ' : 'ยกเลิก'}
                            </button>
                            <button type="button" className="btn btn-submit" onClick={() => currentStep < 4 ? setCurrentStep(currentStep+1) : setIsPreviewOpen(true)} disabled={!isStepValid()}>
                                {currentStep < 4 ? 'ต่อไป' : 'ตรวจสอบข้อมูล'}
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* Modal Popup สำหรับ Preview */}
            {isPreviewOpen && (
                <div className="modal-overlay">
                    <div className="modal-content review-modal shadow-lg">
                        <div className="modal-header">
                            <h2 className="modal-title text-orange">ตรวจสอบข้อมูล</h2>
                        </div>
                        <div className="review-grid">
                            <div className="review-item"><label>ประเภทคดี:</label><p>{casetype}</p></div>
                            <div className="review-item"><label>วันเวลาที่เกิดเหตุ:</label><p>{incidentDate} {incidentTime}</p></div>
                            <div className="review-item"><label>ผู้เสียหาย:</label><p>{victim.title}{victim.firstName} {victim.lastName}</p></div>
                            <div className="review-item"><label>ผู้ต้องหา:</label><p>{suspect.title}{suspect.firstName} {suspect.lastName}</p></div>
                            <div className="review-item full"><label>สรุปข้อเท็จจริง:</label><div className="preview-text-box preview-text-box--fact">{fact_summary}</div></div>
                            <div className="review-item full"><label>ข้อกฎหมาย:</label><div className="preview-text-box">{legal_basis}</div></div>
                            <div className="review-item full"><label>ความเห็นพนักงานอัยการ:</label><div className="preview-text-box">{prosecutor_opinion}</div></div>
                        </div>
                        <div className="modal-actions mt-4">
                            <button className="btn btn-cancel" onClick={() => setIsPreviewOpen(false)} disabled={isSubmitting}>กลับไปแก้ไข</button>
                            <button className="btn btn-submit" onClick={handleFinalSubmit} disabled={isSubmitting}>
                                {isSubmitting ? "กำลังบันทึกและสร้างไฟล์..." : "ยืนยันและสร้างเอกสาร"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportForm;