import { UserRound, MapPin, Cable, Router, UsersRound, Files } from 'lucide-react';
import WorkspaceHeader from '../../shared/components/WorkspaceHeader';
import './NewUserAdd.css';
import { fetchSubscriberUsers } from '../../services/subscriberUsers';
import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { ProgressBar } from "react-loader-spinner";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaUser, FaCheckCircle } from "react-icons/fa";
import { usePermissions } from "../../shared/permissions/PermissionProvider";
import { API } from "../../services/FirebaseConfig";


export default function NewUserAdd() {
  const [currentStep, setCurrentStep] = useState(0);
  const sectionContainer = useRef(null);
  const steps = [
    ['customer-details', 'Customer details'],
    ['installation-address', 'Installation address'],
    ['connection-plan', 'Connection & plan'],
    ['equipment', 'Equipment'],
    ['staff-assignment', 'Staff assignment'],
    ['customer-documents', 'Documents'],
  ];

  const nextStep = () => {
    const section = sectionContainer.current?.querySelector('section:not([hidden])');
    const invalidField = [...(section?.querySelectorAll('input, select, textarea') || [])]
      .find(field => !field.checkValidity());
    if (invalidField) {
      invalidField.reportValidity();
      invalidField.focus();
      return;
    }
    setCurrentStep(step => Math.min(step + 1, steps.length - 1));
  };

  useEffect(() => {
    const heading = sectionContainer.current?.querySelector('section:not([hidden]) h2');
    heading?.focus({ preventScroll: true });
  }, [currentStep]);

  const partnerId = localStorage.getItem("partnerId");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const leadId = searchParams.get('leadId');
  const { hasPermission } = usePermissions();
  const [leadLoading, setLeadLoading] = useState(!!leadId);
  const [leadError, setLeadError] = useState('');

  // --- ALL ORIGINAL STATES PRESERVED ---
  const [company, setCompany] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [email, setEmail] = useState("");
  const [installationAddress, setInstallationAddress] = useState("");
  const [colonyName, setColonyName] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [planAmount, setPlanAmount] = useState("");
  const [securityDeposit, setSecurityDeposit] = useState("");
  const [refundableAmount, setRefundableAmount] = useState("");
  const [activationDate, setActivationDate] = useState(new Date().toISOString().split("T")[0]);
  const [expiryDate, setExpiryDate] = useState(null);
  const [conectiontyp, setConnectionTyp] = useState("");
  const [category, setCategory] = useState("All");
  const [deviceMaker, setDeviceMaker] = useState("All");
  const [filterDevice, setFilterDevice] = useState([]);
  const [deviceSerialNumber, setDeviceSerialNumber] = useState({ serial: "", mac: "" });
  const [identityProof, setIdentityProof] = useState(null);
  const [addressProof, setAddressProof] = useState(null);
  const [cafDocuments, setCafDocuments] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [arraycolony, setArraycolony] = useState([]);
  const [arrayplan, setArrayplan] = useState([]);
  const [arrayisp, setArrayisp] = useState([]);
  const [arrayprovider, setArrayProvider] = useState([]);
  const [arraydevice, setArraydevice] = useState([]);
  const [arraycategory, setArrayCategory] = useState([]);
  const [arraymaker, setArrayMaker] = useState([]);
  const [planDuration, setPlanDuration] = useState(0); 
  const [durationUnit, setDurationUnit] = useState("");
  const [planData, setPlanData] = useState({
    provider: "All", isp: "All", planname: "", activationDate: new Date().toISOString().split("T")[0],
    expiryDate: "", planAmount: "", bandwidth: "", planperiod: "", periodtime: "",
    baseamount: "", remarks: "", plancode: "", installby: "", leadby: "",
  });
  const [arrayuser, setArrayUser] = useState([]);
  const [filterPlans, setFilterPlans] = useState([]);
  const [loader, setLoader] = useState(false);

  // --- ALL ORIGINAL LOGIC PRESERVED ---
  useEffect(() => { initialData(); }, []);

  const initialData = async () => {
    try {
      const [responsePlan, responseColony, responseIsp, responseUsers] = await Promise.all([
        API.get(`/addnew/broadbandplan?partnerId=${partnerId}`),
        API.get(`/subscriber/colonys?partnerId=${partnerId}`),
        API.get(`/subscriber/isps?partnerId=${partnerId}`),
        fetchSubscriberUsers(partnerId),
      ]);
      if (responsePlan.status !== 200 || responseColony.status !== 200 || responseUsers.status !== 200 || responseIsp.status !== 200) return;
      if (responseColony.data) setArraycolony(responseColony.data);
      if (responsePlan.data.plans) {
        const array = Object.keys(responsePlan.data.plans).map(key => ({ ...responsePlan.data.plans[key], planKey: responsePlan.data.plans[key].code || key }));
        setArrayProvider([...new Set(array.map(d => d.provider))]);
        setArrayplan(array);
      }
      if (responseIsp.data) {
        setArrayisp(Object.keys(responseIsp.data).map(key => responseIsp.data[key]));
      }
      if (responseUsers.data) {
        setArrayUser(Object.keys(responseUsers.data).map(key => ({
          name: responseUsers.data[key].empname,
          mobile: responseUsers.data[key].empmobile
        })));
      }
    } catch (e) { console.log(e); }
  };

  useEffect(() => {
    if (!leadId) { setLeadLoading(false); return; }
    let active = true; setLeadLoading(true); setLeadError('');
    Promise.all([API.get(`/leads/${encodeURIComponent(leadId)}`), API.get(`/addnew/broadbandplan?partnerId=${partnerId}`), API.get(`/subscriber/colonys?partnerId=${partnerId}`)])
      .then(([{data: lead}, {data: catalogue}, {data: colonies}]) => {
        if (!active) return;
        if (lead.status !== 'confirmed') throw new Error('Only confirmed leads can be installed.');
        setFullName(lead.name || ''); setMobileNo(lead.phone || ''); setEmail(lead.email || '');
        setInstallationAddress([lead.address, lead.city].filter(Boolean).join(', '));
        setColonyName(lead.colony || ''); setState(lead.state || ''); setPinCode(lead.pinCode || '');
        setCompany(colonies.find(colony => colony.name === lead.colony)?.undercompany || '');
        const plan = Object.values(catalogue.plans || {}).find(plan => plan.code === lead.planCode);
        setPlanData(previous => ({...previous, leadby: lead.communicatedByName || '', ...(plan ? {provider:plan.provider,isp:plan.isp,plancode:plan.code,planname:plan.planname,bandwidth:plan.bandwidth} : {})}));
        if (plan) { setPlanAmount(plan.planamount); setPlanDuration(plan.periodtime); setDurationUnit(plan.planperiod); updateExpirationDate(new Date().toISOString().split('T')[0],plan.periodtime,plan.planperiod); }
      }).catch(error => {if(active) setLeadError(error.response?.data?.message || error.message || 'Unable to load lead.');})
      .finally(() => {if(active)setLeadLoading(false);});
    return () => {active=false;};
  }, [leadId, partnerId]);

  const updateExpirationDate = (newActivationDate, duration, unit) => {
    const date = new Date(newActivationDate);
    if (unit === "Months") date.setMonth(date.getMonth() + parseInt(duration));
    else if (unit === "Years") date.setFullYear(date.getFullYear() + parseInt(duration));
    else if (unit === "Days") date.setDate(date.getDate() + parseInt(duration));
    setExpiryDate(date.toISOString().split("T")[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loader || leadLoading || leadError) return;
    if (leadId && (!hasPermission('CONVERT_TO_LEAD') || !hasPermission('ADD_CUSTOMER'))) { window.alert('Permission denied'); return; }
    setLoader(true);
    if (!fullName || !username || !mobileNo || !company || !installationAddress || !conectiontyp || !planData.isp) {
      toast.error("Mandatory fields must not be empty");
      setLoader(false);
      return;
    }
    try {
      const formData = new FormData();
      formData.append("company", company);
      formData.append("fullName", fullName);
      formData.append("username", username);
      formData.append("mobileNo", mobileNo);
      formData.append("email", email);
      formData.append("installationAddress", installationAddress);
      formData.append("colonyName", colonyName);
      formData.append("state", state);
      formData.append("pinCode", pinCode);
      formData.append("isp", planData.isp);
      formData.append("planName", planData.planname);
      formData.append("planAmount", planAmount);
      formData.append("securityDeposit", securityDeposit);
      formData.append("refundableAmount", refundableAmount);
      formData.append("activationDate", activationDate);
      formData.append("expiryDate", expiryDate);
      formData.append("conectiontyp", conectiontyp);
      formData.append("bandwidth", planData.bandwidth);
      formData.append("provider", planData.provider);
      formData.append("createdAt", new Date().toISOString().split("T")[0]);
      formData.append("installedby", planData.installby);
      formData.append("leadby", planData.leadby);
      formData.append("completedby", localStorage.getItem("contact"));
      formData.append("plancode", planData.plancode);
      formData.append("source", "Web CRM");
      formData.append("documents[addressProof]", "1");
      formData.append("documents[identityProof]", "1");
      formData.append("documents[cafDocument]", "1");
      formData.append("documents[profilePhoto]", "1");
      if (addressProof) formData.append("addressProof", addressProof);
      if (identityProof) formData.append("identityProof", identityProof);
      if (cafDocuments) formData.append("cafDocument", cafDocuments);
      if (profilePhoto) formData.append("profilePhoto", profilePhoto);

      const resp = await API.post(`/addnew?partnerId=${partnerId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (resp.status === 200) {
        if (leadId) {
          try { await API.patch(`/leads/${encodeURIComponent(leadId)}/status`, {status:'installed'}); }
          catch { window.alert('Customer created successfully, but lead status could not be updated. Do not create this customer again.'); navigate('/dashboard/leadmanagment'); return; }
        }
        toast.success("Subscriber added successfully!");
        localStorage.setItem("susbsUserid", resp.data.message.split(" ")[2]);
        navigate("/dashboard/subscriber");
      }
    } catch (e) { toast.error("Error adding subscriber."); } finally { setLoader(false); }
  };

  useEffect(() => {
    let dev = arraydevice;
    if (category !== "All") dev = dev.filter(d => d.devicecategry === category);
    if (deviceMaker !== "All") dev = dev.filter(d => d.makername === deviceMaker);
    setFilterDevice(dev);
  }, [category, deviceMaker, arraydevice]);

  useEffect(() => {
    let p = arrayplan;
    if (planData.provider !== "All") p = p.filter(d => d.provider === planData.provider);
    setFilterPlans(p);
  }, [planData.provider, planData.isp, arrayplan]);

  return (
    <div className="new-user-main customer-create-page">
      
      {leadLoading && <div role="status" className="alert alert-info">Loading lead details…</div>}
      {leadError && <div role="alert" className="alert alert-danger">{leadError}</div>}
      
      {loader && (
        <div className="custom-loader-overlay">
          <div className="loader-box">
            <ProgressBar height="80" width="80" color="#007bff" />
            <h5 className="mt-3 text-white">Uploading Data...</h5>
          </div>
        </div>
      )}

      <div className="container">
        {/* Page Header */}
        <WorkspaceHeader title="Add customer" description="Register a customer, select a plan, and attach their documents." icon={FaUser} />

        <div className="customer-form-layout">
          <nav className="customer-section-nav" aria-label="Customer registration steps">
            <p className="customer-step-progress" role="status">Step {currentStep + 1} of {steps.length}</p>
            {steps.map(([id, title], index) => <button
              key={id}
              type="button"
              aria-current={currentStep === index ? 'step' : undefined}
              disabled={index > currentStep || loader || leadLoading || !!leadError}
              onClick={() => setCurrentStep(index)}
            >{title}</button>)}
          </nav>
          <div className="customer-form-sections" ref={sectionContainer}><section hidden={currentStep !== 0} id="customer-details" className="customer-form-section" aria-labelledby="customer-details-title">
  <header className="customer-section-heading"><span><UserRound size={20} aria-hidden="true" /></span><div><h2 tabIndex={-1} id="customer-details-title">Customer details</h2><p>Contact information and account credentials.</p></div></header>
  <div className="customer-section-fields row g-3"><div className="col-md-6">
                    <label className="form-label small fw-bold">Full Name *</label>
                    <input required value={fullName} onChange={(e) => setFullName(e.target.value)} type="text" className="form-control" placeholder="John Doe" />
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Username *</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">@</span>
                      <input required onChange={(e) => setUsername(e.target.value)} type="text" className="form-control" />
                    </div>
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Mobile No. *</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">+91</span>
                      <input required value={mobileNo} onChange={(e) => setMobileNo(e.target.value)} maxLength={10} type="text" className="form-control" />
                    </div>
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Email Address</label>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="form-control" placeholder="example@mail.com" />
                  </div></div>
</section>
<section hidden={currentStep !== 1} id="installation-address" className="customer-form-section" aria-labelledby="installation-address-title">
  <header className="customer-section-heading"><span><MapPin size={20} aria-hidden="true" /></span><div><h2 tabIndex={-1} id="installation-address-title">Installation address</h2><p>Choose the colony and enter the service location.</p></div></header>
  <div className="customer-section-fields row g-3"><div className="col-md-6">
                    <label className="form-label small fw-bold">Company (Auto-Selected)</label>
                    <input value={company} className="form-control bg-light" disabled placeholder="Select colony first" />
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Colony Name *</label>
                    <select value={colonyName} onChange={(e) => {
                      const sel = e.target.value; setColonyName(sel);
                      const obj = arraycolony.find(c => c.name === sel);
                      setCompany(obj ? obj.undercompany : "");
                    }} className="form-select border-primary-subtle" required>
                      <option value="">Choose Colony...</option>
                      {arraycolony.map((c, i) => <option key={i} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Installation Address *</label>
                    <textarea required value={installationAddress} onChange={(e) => setInstallationAddress(e.target.value)} className="form-control" rows="2"></textarea>
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">State</label>
                    <input value={state} onChange={(e) => setState(e.target.value)} type="text" className="form-control" />
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">PIN Code</label>
                    <input value={pinCode} onChange={(e) => setPinCode(e.target.value)} type="text" className="form-control" />
                  </div></div>
</section>
<section hidden={currentStep !== 2} id="connection-plan" className="customer-form-section" aria-labelledby="connection-plan-title">
  <header className="customer-section-heading"><span><Cable size={20} aria-hidden="true" /></span><div><h2 tabIndex={-1} id="connection-plan-title">Connection & plan</h2><p>Select the service plan, charges, and activation dates.</p></div></header>
  <div className="customer-section-fields row g-3"><div className="col-md-6">
                    <label className="form-label small fw-bold">Select ISP *</label>
                    <select value={planData.isp} onChange={(e) => setPlanData({...planData, isp: e.target.value})} className="form-select border-success-subtle">
                      <option value="">Choose...</option>
                      {arrayisp.map((isp, i) => <option key={i} value={isp}>{isp}</option>)}
                    </select>
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Provider</label>
                    <select value={planData.provider} onChange={(e) => setPlanData({...planData, provider: e.target.value})} className="form-select">
                      <option value="All">All Providers</option>
                      {arrayprovider.map((p, i) => <option key={i} value={p}>{p}</option>)}
                    </select>
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Plan Name *</label>
                    <select value={planData.plancode} onChange={(e) => {
                      const sel = e.target.value;
                      const obj = arrayplan.find(p => p.planKey === sel);
                      if (obj) {
                        setPlanAmount(obj.planamount);
                        setPlanData({...planData, plancode: sel, bandwidth: obj.bandwidth, provider: obj.provider, planname: obj.planname });
                        setPlanDuration(obj.periodtime); setDurationUnit(obj.planperiod);
                        updateExpirationDate(activationDate, obj.periodtime, obj.planperiod);
                      }
                    }} className="form-select border-success-subtle">
                      <option value="">Select Plan</option>
                      {filterPlans.map((p, i) => <option key={i} value={p.planKey}>{p.planname}</option>)}
                    </select>
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Plan Amount</label>
                    <input value={planAmount} onChange={(e) => setPlanAmount(e.target.value)} className="form-control fw-bold text-success" />
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Security Deposit</label>
                    <input onChange={(e) => { setSecurityDeposit(e.target.value); setRefundableAmount(e.target.value); }} type="text" className="form-control" />
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Refundable Amount</label>
                    <input value={refundableAmount} onChange={(e) => setRefundableAmount(e.target.value)} type="text" className="form-control" />
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Activation Date</label>
                    <input value={activationDate} type="date" onChange={(e) => {
                      setActivationDate(e.target.value);
                      updateExpirationDate(e.target.value, planDuration, durationUnit);
                    }} className="form-control" />
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Expiry Date</label>
                    <input value={expiryDate} type="date" disabled className="form-control bg-light" />
                  </div>
<div className="col-md-6">
                    <label className="form-label small fw-bold">Connection Type *</label>
                    <select required onChange={(e) => setConnectionTyp(e.target.value)} className="form-select border-success-subtle">
                      <option value="">Choose...</option>
                      <option value="FTTH">FTTH</option>
                      <option value="EtherNet">EtherNet</option>
                    </select>
                  </div></div>
</section>
<section hidden={currentStep !== 3} id="equipment" className="customer-form-section" aria-labelledby="equipment-title">
  <header className="customer-section-heading"><span><Router size={20} aria-hidden="true" /></span><div><h2 tabIndex={-1} id="equipment-title">Equipment</h2><p>Choose the device to assign to this customer.</p></div></header>
  <div className="customer-section-fields row g-3"><div className="col-md-6">
                  <label className="form-label small fw-bold">Device Maker</label>
                  <select onChange={(e) => setDeviceMaker(e.target.value)} className="form-select">
                    <option value="All">All Makers</option>
                    {arraymaker.map((m, i) => <option key={i} value={m}>{m}</option>)}
                  </select>
                </div>
<div className="col-md-6">
                  <label className="form-label small fw-bold">Category</label>
                  <select onChange={(e) => setCategory(e.target.value)} className="form-select">
                    <option value="All">All Categories</option>
                    {arraycategory.map((c, i) => <option key={i} value={c}>{c}</option>)}
                  </select>
                </div>
<div className="col-md-6">
                  <label className="form-label small fw-bold">MAC / Serial No *</label>
                  <input onChange={(e) => {
                    const mac = e.target.value;
                    const dev = arraydevice.find(d => d.macno === mac);
                    if (dev) setDeviceSerialNumber({ ...deviceSerialNumber, mac, serial: dev.serialno });
                  }} className="form-control border-warning-subtle" list="devList" placeholder="Search..." />
                  <datalist id="devList">
                    {filterDevice.map((d, i) => <option key={i} value={d.macno}>{d.serialno}</option>)}
                  </datalist>
                </div></div>
</section>
<section hidden={currentStep !== 4} id="staff-assignment" className="customer-form-section" aria-labelledby="staff-assignment-title">
  <header className="customer-section-heading"><span><UsersRound size={20} aria-hidden="true" /></span><div><h2 tabIndex={-1} id="staff-assignment-title">Staff assignment</h2><p>Assign installation personnel and the lead owner.</p></div></header>
  <div className="customer-section-fields row g-3"><div className="col-md-6">
                  <label className="form-label small fw-bold">Installed By *</label>
                  <select onChange={(e) => setPlanData({...planData, installby: e.target.value})} className="form-select border-warning-subtle">
                    <option value="">Select Personnel</option>
                    {arrayuser.map((u, i) => <option key={i} value={u.mobile}>{u.name}</option>)}
                  </select>
                </div>
<div className="col-md-6">
                  <label className="form-label small fw-bold">Lead By *</label>
                  <select value={planData.leadby} onChange={(e) => setPlanData({...planData, leadby: e.target.value})} className="form-select border-warning-subtle">
                    <option value="">Select Lead</option>
                    {arrayuser.map((u, i) => <option key={i} value={u.name}>{u.name}</option>)}
                  </select>
                </div></div>
</section>
<section hidden={currentStep !== 5} id="customer-documents" className="customer-form-section" aria-labelledby="customer-documents-title">
  <header className="customer-section-heading"><span><Files size={20} aria-hidden="true" /></span><div><h2 tabIndex={-1} id="customer-documents-title">Documents</h2><p>Attach identity, address, CAF, and profile files.</p></div></header>
  <div className="customer-section-fields row g-3"><div className="col-md-6">
                  <label className="form-label small fw-bold">Identity Proof</label>
                  <input onChange={(e) => setIdentityProof(e.target.files[0])} type="file" className="form-control form-control-sm" />
                </div>
<div className="col-md-6">
                  <label className="form-label small fw-bold">Address Proof</label>
                  <input onChange={(e) => setAddressProof(e.target.files[0])} type="file" className="form-control form-control-sm" />
                </div>
<div className="col-md-6">
                  <label className="form-label small fw-bold">CAF Documents</label>
                  <input onChange={(e) => setCafDocuments(e.target.files[0])} type="file" className="form-control form-control-sm" />
                </div>
<div className="col-md-6">
                  <label className="form-label small fw-bold">Profile Photo</label>
                  <input onChange={(e) => setProfilePhoto(e.target.files[0])} type="file" className="form-control form-control-sm" />
                </div></div>
</section></div>
        </div>

        <footer className="customer-wizard-footer">
          <button type="button" className="customer-wizard-back" disabled={currentStep === 0 || loader} onClick={() => setCurrentStep(step => step - 1)}>Back</button>
          {currentStep < steps.length - 1 ? <button
            type="button"
            className="btn btn-primary"
            disabled={loader || leadLoading || !!leadError}
            onClick={nextStep}
          >Next</button> : <button
            type="button"
            disabled={loader || leadLoading || !!leadError}
            onClick={handleSubmit}
            className="btn btn-primary"
          ><FaCheckCircle className="me-2" /> Create customer</button>}
        </footer>
      </div>

      
    </div>
  );
}