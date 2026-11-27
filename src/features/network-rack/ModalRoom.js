import './ModalRoom.css';
import './NetworkTheme.css';
import { onValue, ref, set } from 'firebase/database';
import React, { useCallback, useEffect, useState } from 'react';
import { db } from '../../services/FirebaseConfig';
import { toast } from 'react-toastify';
import { MapPin, PlusCircle, X } from 'lucide-react'; // Icons for better UX

const ModalRoom = ({ show, closeModal }) => {
    const [officename, setOfiiceName] = useState('');
    const [arrayoffice, setArrayOffice] = useState([]);

    const officeRef = ref(db, `Master/Offices`);

    const fetchOffice = useCallback(() => {
        onValue(officeRef, (officeSnap) => {
            if (officeSnap.exists()) {
                const officeArray = [];
                officeSnap.forEach((officeChild) => {
                    const name = officeChild.key;
                    officeArray.push(name);
                });
                setArrayOffice(officeArray);
            }
        });
    }, [officeRef]);

    const handleClick = () => {
        if (!officename) {
            toast.error("Please select an office");
            return;
        }

        const rackRef = ref(db, `Rack Info/${officename}`);
        const RoomData = {
            officename: officename,
            creationdate: new Date().toISOString().split('T')[0],
            createby: localStorage.getItem('contact')
        };

        set(rackRef, RoomData).then(() => {
            toast.success('Server Room Added Successfully!');
            closeModal();
        });
    };

    useEffect(() => {
        if (show) {
            fetchOffice();
        }
    }, [show, fetchOffice]);

    if (!show) return null;

    return (
        <div className="custom-modal-overlay app-modal-overlay network-ModalRoom network-theme" onClick={closeModal}>
            <div className="custom-modal-container app-modal-surface" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header-redesign app-modal-header">
                    <div className="d-flex align-items-center gap-2">
                        <div className="icon-box">
                            <MapPin size={20} className="text-primary" />
                        </div>
                        <h5 className="m-0 fw-bold">Select Office</h5>
                    </div>
                    <button className="close-btn" onClick={closeModal}>
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="modal-body-redesign app-modal-body">
                    <p className="text-muted small mb-4">
                        Initialize a new network infrastructure record by assigning it to an existing office location.
                    </p>
                    
                    <div className="form-group mb-4">
                        <label className="custom-label mb-2">Office Location</label>
                        <select 
                            onChange={(e) => setOfiiceName(e.target.value)} 
                            className="form-select custom-select-field"
                            value={officename}
                        >
                            <option value=''>Choose an office location...</option>
                            {arrayoffice.length > 0 ? (
                                arrayoffice.map((name, index) => (
                                    <option key={index} value={name}>{name}</option>
                                ))
                            ) : (
                                <option value='' disabled>No Locations Found</option>
                            )}
                        </select>
                    </div>

                    {/* Action Button */}
                    <button 
                        onClick={handleClick} 
                        className="btn-submit-redesign app-modal-primary"
                        disabled={!officename}
                    >
                        <PlusCircle size={18} />
                        <span>Initialize Server Room</span>
                    </button>
                </div>
            </div>

            
        </div>
    );
};

export default ModalRoom;