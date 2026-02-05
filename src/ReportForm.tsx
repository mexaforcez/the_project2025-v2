// src/ReportForm.tsx
import React, { useState } from 'react';
import './styles/ReportForm.css';
import Stepper from '../components/Stepper'; 

// --- Component ย่อยสำหรับแถวกรอกข้อมูล (ใช้ Grid 80px 1fr ตาม CSS เดิม) ---
const PersonInputRow = ({ label, index, person, onUpdate, titleOptions, isFirst }: any) => (
    <div className="person-row">
        {/* แสดง "ผู้เสียหาย/ผู้ต้องหา" เฉพาะแถวแรกของกลุ่ม */}
        <div className="person-label">{isFirst ? label : ""}</div>
        <div className="person-fields">
            {/* คำนำหน้า */}
            <div className="form-group person-title">
                <label style={{ display: isFirst ? 'block' : 'none' }}>คำนำหน้า</label>
                <div className="select-wrapper">
                    <select value={person.title} onChange={(e) => onUpdate(index, 'title', e.target.value)}>
                        <option value="" disabled>ระบุ</option>
                        {titleOptions.map((title: string) => (
                            <option key={title} value={title}>{title}</option>
                        ))}
                    </select>
                </div>
            </div>
            
            {/* ชื่อ */}
            <div className="form-group person-name">
                <label style={{ display: isFirst ? 'block' : 'none' }}>ชื่อ</label>
                <input 
                    type="text" 
                    value={person.firstName}
                    onChange={(e) => onUpdate(index, 'firstName', e.target.value)}
                    placeholder="ชื่อ"
                />
            </div>
            
            {/* นามสกุล */}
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
);

const Step1Content = ({ victims, setVictims, suspects, setSuspects, otherState, titleOptions }: any) => {
    
    const updatePerson = (list: any[], setList: Function, index: number, field: string, value: string) => {
        const newList = [...list];
        newList[index] = { ...newList[index], [field]: value };
        setList(newList);
    };

    const handleAdjust = (list: any[], setList: Function, amount: number) => {
        if (amount > 0) setList([...list, { title: '', firstName: '', lastName: '' }]);
        else if (list.length > 1) setList(list.slice(0, -1));
    };

    return (
        <div className="details-section animate-fade-in">
            <h2 className="section-title">1. ข้อเท็จจริง</h2>

            {/* กลุ่มผู้เสียหาย */}
            <div className="person-container">
                <div className="counter-header">
                    <div className="person-label">ผู้เสียหาย</div>
                    <div className="counter-controls">
                        <span className="counter-label-text">เพิ่มจำนวน</span>
                        <div className="counter-group">
                            <button type="button" onClick={() => handleAdjust(victims, setVictims, -1)}>-</button>
                            <input type="text" value={victims.length} readOnly />
                            <button type="button" onClick={() => handleAdjust(victims, setVictims, 1)}>+</button>
                        </div>
                    </div>
                </div>
                {victims.map((v: any, i: number) => (
                    <PersonInputRow 
                        key={`v-${i}`} index={i} person={v} 
                        isFirst={i === 0} titleOptions={titleOptions}
                        onUpdate={(idx: any, f: any, val: any) => updatePerson(victims, setVictims, idx, f, val)}
                    />
                ))}
            </div>

            <hr className="divider-dashed" />

            {/* กลุ่มผู้ต้องหา */}
            <div className="person-container">
                <div className="counter-header">
                    <div className="person-label">ผู้ต้องหา</div>
                    <div className="counter-controls">
                        <span className="counter-label-text">เพิ่มจำนวน</span>
                        <div className="counter-group">
                            <button type="button" onClick={() => handleAdjust(suspects, setSuspects, -1)}>-</button>
                            <input type="text" value={suspects.length} readOnly />
                            <button type="button" onClick={() => handleAdjust(suspects, setSuspects, 1)}>+</button>
                        </div>
                    </div>
                </div>
                {suspects.map((s: any, i: number) => (
                    <PersonInputRow 
                        key={`s-${i}`}  index={i} person={s} 
                        isFirst={i === 0} titleOptions={titleOptions}
                        onUpdate={(idx: any, f: any, val: any) => updatePerson(suspects, setSuspects, idx, f, val)}
                    />
                ))}
            </div>

            {/* Date, Time, and Location */}
            <div className="form-grid-three">
                {/* ช่องวันที่ */}
                <div className="form-group">
                    <label>วันที่เกิดเหตุ</label>
                    <div className="input-with-icon">
                        <input 
                            type="date" 
                            value={otherState.incidentDate} 
                            onChange={(e) => otherState.setIncidentDate(e.target.value)}
                            required 
                        />
                        <span className="input-icon calendar-icon"></span>
                    </div>
                </div>

                {/* ช่องเวลา */}
                <div className="form-group time-group">
                    <label>เวลาเกิดเหตุ</label>
                    <div className="input-with-icon">
                        <input 
                            type="time" 
                            step="1" 
                            value={otherState.incidentTime} 
                            onChange={(e) => otherState.setIncidentTime(e.target.value)}
                            required
                        />
                    <span className="input-icon clock-icon"></span>
                </div>
            </div>

                {/* ช่องสถานที่ */}
                <div className="form-group location-group">
                    <label>สถานที่เกิดเหตุ</label>
                        <input 
                            type="text" 
                            value={otherState.incidentLocation} 
                            onChange={(e) => otherState.setIncidentLocation(e.target.value)} 
                            placeholder="ระบุสถานที่ที่เกิดเหตุโดยละเอียด" 
                        />
                </div>
            </div>

            <div className="form-group">
                <label>ลักษณะการทำร้าย</label>
                <textarea rows={3} value={otherState.offenseNature} onChange={(e) => otherState.setOffenseNature(e.target.value)} placeholder="อธิบายการกระทำผิด..." />
            </div>

            <div className="form-group">
                <label>อาวุธที่ใช้</label>
                <textarea rows={2} value={otherState.seizedItems} onChange={(e) => otherState.setSeizedItems(e.target.value)} placeholder="ระบุวัตถุ/อาวุธที่ใช้..." />
            </div>
        </div>
    );
};

// --- Step 2-5 (เหมือนเดิม) ---
const Step2Content = () => <div className="details-section animate-fade-in"><div className="info-box"><h2 className="section-title">2. ประเด็นปัญหาทางกฎหมาย</h2><textarea rows={5} placeholder="ระบุประเด็นหลัก..."></textarea></div></div>;
const Step3Content = () => <div className="details-section animate-fade-in"><div className="info-box"><h2 className="section-title">3. ข้อกฎหมายที่เกี่ยวข้อง</h2><textarea rows={5} placeholder="อ้างอิงมาตรา..."></textarea></div></div>;
const Step4Content = () => <div className="details-section animate-fade-in"><div className="info-box"><h2 className="section-title">4. ข้อคิดเห็นทางกฎหมาย</h2><textarea rows={5} placeholder="สรุปความเห็น..."></textarea></div></div>;
const Step5Content = () => <div className="details-section animate-fade-in"><div className="info-box"><h2 className="section-title">5. ความเห็นเพิ่มเติม (ถ้ามี)</h2><textarea rows={5} placeholder="ข้อเสนอแนะ..."></textarea></div></div>;

const ReportForm = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedCaseType, setSelectedCaseType] = useState('');

    // --- State สำหรับข้อมูลบุคคล (เป็น Array) ---
    const [victims, setVictims] = useState([{ title: '', firstName: '', lastName: '' }]);
    const [suspects, setSuspects] = useState([{ title: '', firstName: '', lastName: '' }]);

    // State อื่นๆ
    const [incidentDate, setIncidentDate] = useState('');
    const [incidentTime, setIncidentTime] = useState('');
    const [incidentLocation, setIncidentLocation] = useState('');
    const [offenseNature, setOffenseNature] = useState('');
    const [seizedItems, setSeizedItems] = useState('');

    const titleOptions = ['นาย', 'นาง', 'นางสาว'];
    const steps = [{ label: 'ข้อเท็จจริง' }, { label: 'ประเด็นปัญหา' }, { label: 'ข้อกฎหมาย' }, { label: 'ข้อคิดเห็น' }, { label: 'เพิ่มเติม' }];

    const renderStepContent = () => {
        const otherState = { incidentDate, setIncidentDate, incidentTime, setIncidentTime, incidentLocation, setIncidentLocation, offenseNature, setOffenseNature, seizedItems, setSeizedItems };
        
        switch (currentStep) {
            case 1: return <Step1Content victims={victims} setVictims={setVictims} suspects={suspects} setSuspects={setSuspects} otherState={otherState} titleOptions={titleOptions} />;
            case 2: return <Step2Content />;
            case 3: return <Step3Content />;
            case 4: return <Step4Content />;
            case 5: return <Step5Content />;
            default: return null;
        }
    };

    

    return (
        <div className="report-form-container">
            <h1 className="form-title">แบบฟอร์มความเห็นและคำสั่งของพนักงานอัยการ (อ.ก.4)</h1>
            <form className="form-content" onSubmit={(e) => e.preventDefault()}>
                <div className="form-group select-550">
                    <label>เลือกหมวดหมู่คดี</label>
                    <div className="select-wrapper">
                        <select value={selectedCategory} onChange={(e) => {setSelectedCategory(e.target.value); setSelectedCaseType('');}}>
                            <option value="" disabled>เลือกหมวดหมู่คดี</option>
                            <option value="criminal">คดีอาญา</option>
                            <option value="civil">คดีแพ่ง</option>
                        </select>
                    </div>
                </div>

                {selectedCategory && (
                    <div className="form-group animate-fade-in select-550">
                        <label>เลือกประเภทคดี</label>
                        <div className="select-wrapper">
                            <select value={selectedCaseType} onChange={(e) => setSelectedCaseType(e.target.value)}>
                                <option value="" disabled>เลือกประเภทคดี</option>
                                {selectedCategory === 'criminal' ? 
                                    ['ทำร้ายร่างกาย', 'ฆาตกรรม', 'ยาเสพติด'].map(t => <option key={t} value={t}>{t}</option>) :
                                    ['คดีมรดก', 'คดีที่ดิน'].map(t => <option key={t} value={t}>{t}</option>)
                                }
                            </select>
                        </div>
                    </div>
                )}

                {selectedCaseType && (
                    <>
                        <Stepper currentStep={currentStep} steps={steps} />
                        {renderStepContent()}
                        <div className="form-actions">
                            <button type="button" className="btn btn-cancel" onClick={() => currentStep > 1 ? setCurrentStep(currentStep-1) : setSelectedCaseType('')}>
                                {currentStep > 1 ? 'ย้อนกลับ' : 'ยกเลิก'}
                            </button>
                            <button type="button" className="btn btn-submit" onClick={() => currentStep < 5 ? setCurrentStep(currentStep+1) : console.log('Submit')}>
                                {currentStep < 5 ? 'ต่อไป' : 'ส่งรายงาน'}
                            </button>
                        </div>
                    </>
                )}
            </form>
        </div>
    );
};

export default ReportForm;