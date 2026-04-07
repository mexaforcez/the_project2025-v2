import React, { useState, useCallback, useMemo } from 'react';
import '../styles/ReportForm.css';
import Stepper from '../components/Stepper';
import { uploadCaseJson } from '../services/auth';

// --- Sub-components (แยกออกมาเพื่อความสะอาดของโค้ด) ---

const PersonInputRow = React.memo(({ label, index, person, onUpdate, titleOptions, isFirst }: any) => (
    <div className="person-row">
        <div className="person-label">{isFirst ? label : ""}</div>
        <div className="person-fields">
            <div className="form-group person-title">
                <label style={{ display: isFirst ? 'block' : 'none' }}>คำนำหน้า</label>
                <div className="select-wrapper">
                    <select 
                        value={person.title} 
                        onChange={(e) => onUpdate(index, 'title', e.target.value)}
                    >
                        <option value="" disabled>ระบุ</option>
                        {titleOptions.map((title: string) => (
                            <option key={title} value={title}>{title}</option>
                        ))}
                    </select>
                </div>
            </div>
            <div className="form-group person-name">
                <label style={{ display: isFirst ? 'block' : 'none' }}>ชื่อ</label>
                <input 
                    type="text" 
                    value={person.firstName}
                    onChange={(e) => onUpdate(index, 'firstName', e.target.value)}
                    placeholder="ชื่อ"
                />
            </div>
            <div className="form-group person-surname">
                <label style={{ display: isFirst ? 'block' : 'none' }}>นามสกุล</label>
                <input 
                    type="text" 
                    value={person.lastName}
                    onChange={(e) => onUpdate(index, 'lastName', e.target.value)}
                    placeholder="นามสกุล"
                />
            </div>
        </div>
    </div>
));

const StepContentBox = ({ title, placeholder, value, onChange }: any) => (
    <div className="details-section animate-fade-in">
        <div className="info-box">
            <h2 className="section-title">{title}</h2>
            <textarea 
                rows={8} 
                placeholder={placeholder} 
                value={value} 
                onChange={(e) => onChange(e.target.value)}
            ></textarea>
        </div>
    </div>
);

// --- Main Component ---
const ReportForm = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [casetype, setCasetype] = useState(''); 
    const [fact_summary, setFact_summary] = useState('');
    const [legal_basis, setLegal_basis] = useState('');
    const [prosecutor_opinion, setProsecutor_opinion] = useState('');
    const [victims, setVictims] = useState([{ title: '', firstName: '', lastName: '' }]);
    const [suspects, setSuspects] = useState([{ title: '', firstName: '', lastName: '' }]);
    const [incidentDate, setIncidentDate] = useState('');
    const [incidentTime, setIncidentTime] = useState('');

    const titleOptions = useMemo(() => ['นาย', 'นาง', 'นางสาว'], []);
    const steps = useMemo(() => [{ label: 'ข้อเท็จจริง' }, { label: 'สรุปข้อเท็จจริง' }, { label: 'ข้อกฎหมาย' }, { label: 'ข้อคิดเห็น' }], []);

    // --- Logic Handlers ---
    const updatePerson = useCallback((type: 'victim' | 'suspect', index: number, field: string, value: string) => {
        if (type === 'victim') {
            const newList = [...victims];
            newList[index] = { ...newList[index], [field]: value };
            setVictims(newList);
        } else {
            const newList = [...suspects];
            newList[index] = { ...newList[index], [field]: value };
            setSuspects(newList);
        }
    }, [victims, suspects]);

    const handleAdjust = useCallback((type: 'victim' | 'suspect', amount: number) => {
        if (type === 'victim') {
            if (amount > 0) setVictims([...victims, { title: '', firstName: '', lastName: '' }]);
            else if (victims.length > 1) setVictims(victims.slice(0, -1));
        } else {
            if (amount > 0) setSuspects([...suspects, { title: '', firstName: '', lastName: '' }]);
            else if (suspects.length > 1) setSuspects(suspects.slice(0, -1));
        }
    }, [victims, suspects]);

    const isStepValid = () => {
        switch (currentStep) {
            case 1:
                const victimsValid = victims.every(v => v.title && v.firstName.trim() && v.lastName.trim());
                const suspectsValid = suspects.every(s => s.title && s.firstName.trim() && s.lastName.trim());
                return victimsValid && suspectsValid && incidentDate && incidentTime && casetype;
            case 2: return fact_summary.trim().length >= 5;
            case 3: return legal_basis.trim().length >= 5;
            case 4: return prosecutor_opinion.trim().length >= 5;
            default: return false;
        }
    };

    const handleGenerateReport = async () => {
        const line = (p: { title: string; firstName: string; lastName: string }) =>
            `${p.title}${p.firstName} ${p.lastName}`.trim();
        const victim_name = victims.map(line).join(', ');
        const suspect_name = suspects.map(line).join(', ');
        const victim_list = victims.map(line).join('\n');
        const suspect_list = suspects.map(line).join('\n');
        const event_date = `${incidentDate} เวลา ${incidentTime} น.`;
        const caseCategoryLabel =
            selectedCategory === 'criminal' ? 'คดีอาญา' : selectedCategory || null;
        const finalData = {
            victim_name,
            suspect_name,
            victim_list,
            suspect_list,
            event_date,
            fact_summary,
            legal_basis,
            prosecutor_opinion,
            casetype,
            case_category: caseCategoryLabel,
        };

        try {
            await uploadCaseJson(finalData);
            alert("บันทึกรายงานสำเร็จแล้วครับ Kiti!");
            window.location.href = "/manage";
        } catch (error) {
            console.error("Error:", error);
            alert("เกิดข้อผิดพลาดในการส่งข้อมูล");
        }
    };

    // --- Render Content ---
    const renderStepContent = () => {
        switch (currentStep) {
            case 1: 
                return (
                    <div className="details-section animate-fade-in">
                        {/* Section: Victims */}
                        <div className="person-container">
                            <div className="counter-header">
                                <div className="person-label">ผู้เสียหาย</div>
                                <div className="counter-controls">
                                    <span className="counter-label-text">เพิ่มจำนวน</span>
                                    <div className="counter-group">
                                        <button type="button" onClick={() => handleAdjust('victim', -1)}>-</button>
                                        <input type="text" value={victims.length} readOnly />
                                        <button type="button" onClick={() => handleAdjust('victim', 1)}>+</button>
                                    </div>
                                </div>
                            </div>
                            {victims.map((v, i) => (
                                <PersonInputRow 
                                    key={`v-${i}`} 
                                    index={i} 
                                    person={v} 
                                    label="ผู้เสียหาย" 
                                    isFirst={i === 0} 
                                    titleOptions={titleOptions}
                                    onUpdate={(idx: number, f: string, val: string) => updatePerson('victim', idx, f, val)}
                                />
                            ))}
                        </div>

                        <hr className="divider-dashed" />

                        {/* Section: Suspects */}
                        <div className="person-container">
                            <div className="counter-header">
                                <div className="person-label">ผู้ต้องหา</div>
                                <div className="counter-controls">
                                    <span className="counter-label-text">เพิ่มจำนวน</span>
                                    <div className="counter-group">
                                        <button type="button" onClick={() => handleAdjust('suspect', -1)}>-</button>
                                        <input type="text" value={suspects.length} readOnly />
                                        <button type="button" onClick={() => handleAdjust('suspect', 1)}>+</button>
                                    </div>
                                </div>
                            </div>
                            {suspects.map((s, i) => (
                                <PersonInputRow 
                                    key={`s-${i}`} 
                                    index={i} 
                                    person={s} 
                                    label="ผู้ต้องหา" 
                                    isFirst={i === 0} 
                                    titleOptions={titleOptions}
                                    onUpdate={(idx: number, f: string, val: string) => updatePerson('suspect', idx, f, val)}
                                />
                            ))}
                        </div>

                        {/* Date & Time Section */}
                        <div className="form-grid-three">
                            <div className="form-group">
                                <label htmlFor="incident-date">วันที่เกิดเหตุ</label>
                                <input 
                                    id="incident-date"
                                    type="date" 
                                    value={incidentDate} 
                                    onChange={(e) => setIncidentDate(e.target.value)} 
                                    required 
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="incident-time">เวลาเกิดเหตุ</label>
                                <input 
                                    id="incident-time"
                                    type="time" 
                                    value={incidentTime} 
                                    onChange={(e) => setIncidentTime(e.target.value)} 
                                    required 
                                />
                            </div>
                        </div>
                    </div>
                );
            case 2: return <StepContentBox title="2. สรุปข้อเท็จจริง" placeholder="ระบุประเด็นหลัก..." value={fact_summary} onChange={setFact_summary} />;
            case 3: return <StepContentBox title="3. ข้อกฎหมายที่เกี่ยวข้อง" placeholder="อ้างอิงมาตรา..." value={legal_basis} onChange={setLegal_basis} />;
            case 4: return <StepContentBox title="4. ข้อคิดเห็นทางกฎหมาย" placeholder="สรุปความเห็นของอัยการ..." value={prosecutor_opinion} onChange={setProsecutor_opinion} />;
            default: return null;
        }
    };

    return (
        <div className="report-form-container">
            <h1 className="form-title">แบบฟอร์มความเห็นและคำสั่งของพนักงานอัยการ (อ.ก.4)</h1>
            <div className="form-content">
                <div className="form-group select-550">
                    <label>เลือกหมวดหมู่คดี</label>
                    <select value={selectedCategory} onChange={(e) => {setSelectedCategory(e.target.value); setCasetype('');}}>
                        <option value="" disabled>เลือกหมวดหมู่คดี</option>
                        <option value="criminal">คดีอาญา</option>
                    </select>
                </div>
                {selectedCategory && (
                    <div className="form-group animate-fade-in select-550">
                        <label>เลือกประเภทคดี</label>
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
                            <button 
                                type="button" 
                                className="btn btn-submit" 
                                onClick={() => currentStep < 4 ? setCurrentStep(currentStep+1) : handleGenerateReport()}
                                disabled={!isStepValid()}
                            >
                                {currentStep < 4 ? 'ต่อไป' : 'สร้างรายงาน'}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ReportForm;