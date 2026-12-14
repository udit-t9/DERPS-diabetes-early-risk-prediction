import React, { useState } from 'react';
import axios from 'axios';
import { 
  Activity, Droplet, Heart, User, Info, CheckCircle2, AlertCircle, 
  Database, Code, GraduationCap, Dna, ActivitySquare, Baby, Layers, Microscope, FileSpreadsheet
} from 'lucide-react';

export default function App() {
  const [isPredicting, setIsPredicting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [resultData, setResultData] = useState({ probability: 0, risk_level: '', prediction: 0 });
  
  const [formData, setFormData] = useState({
    Pregnancies: '', Glucose: '', BloodPressure: '', SkinThickness: '',
    Insulin: '', BMI: '', DiabetesPedigreeFunction: '', Age: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: parseFloat(e.target.value) || '' });
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setIsPredicting(true);

    try {
      const response = await axios.post('http://127.0.0.1:8000/predict', formData);
      setResultData(response.data);
      setShowResults(true);
    } catch (error) {
      console.error("Error making prediction:", error);
      alert("Failed to connect to the model.");
    } finally {
      setIsPredicting(false);
    }
  };

  const probPercentage = (resultData.probability * 100).toFixed(1);

  return (
    <div className="relative font-sans text-slate-100 overflow-x-hidden scroll-smooth">
      
      {/* GLOBAL BACKGROUND: Cosmic Heart Image */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/57dc9e85-96fe-4aae-ac82-266b5897f654.jpg')" }}
      ></div>
      {/* Dark frosted overlay for readability */}
      <div className="fixed inset-0 z-0 bg-slate-950/85 backdrop-blur-[4px]"></div>

      {/* STICKY NAVIGATION */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/50 backdrop-blur-lg border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-6 h-6 text-rose-500" />
            <span className="text-lg font-bold text-white tracking-wide">DERPS</span>
          </div>
          <div className="flex gap-6 text-sm font-medium text-slate-300">
            <a href="#dashboard" className="hover:text-cyan-400 transition-colors">Dashboard</a>
            <a href="#dictionary" className="hover:text-cyan-400 transition-colors">Clinical Guide</a>
            <a href="#about" className="hover:text-cyan-400 transition-colors">About Project</a>
          </div>
        </div>
      </nav>

      {/* PAGE 1: THE DASHBOARD */}
      <section id="dashboard" className="relative z-10 min-h-screen pt-24 pb-12 px-6 md:px-10 max-w-7xl mx-auto flex flex-col justify-center">
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-3 drop-shadow-lg">
            AI Health <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-rose-600">Assistant</span>
          </h1>
          <p className="text-lg text-slate-300 font-light">Diabetes Early-Risk Prediction System • Level-2 Meta-Learning Inference</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Input Form */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <div className="p-6">
                <h2 className="text-xl font-semibold tracking-tight text-white mb-2">Patient Biometrics</h2>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed">Enter the clinical parameters below to initiate the predictive pipeline.</p>
                
                <form onSubmit={handlePredict} className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <Input name="Age" label="Age" placeholder="Years" value={formData.Age} onChange={handleChange} />
                    <Input name="BMI" label="BMI" placeholder="kg/m²" value={formData.BMI} onChange={handleChange} />
                    <Input name="Glucose" label="Glucose" placeholder="mg/dL" value={formData.Glucose} onChange={handleChange} />
                    <Input name="BloodPressure" label="Blood Pressure" placeholder="mmHg" value={formData.BloodPressure} onChange={handleChange} />
                    <Input name="Insulin" label="Insulin" placeholder="μU/mL" value={formData.Insulin} onChange={handleChange} />
                    <Input name="SkinThickness" label="Skin Thickness" placeholder="mm" value={formData.SkinThickness} onChange={handleChange} />
                    <Input name="Pregnancies" label="Pregnancies" placeholder="Count" value={formData.Pregnancies} onChange={handleChange} />
                    <Input name="DiabetesPedigreeFunction" label="Pedigree" placeholder="Score" value={formData.DiabetesPedigreeFunction} onChange={handleChange} />
                  </div>

                  <button 
                    type="submit" disabled={isPredicting}
                    className="w-full mt-6 inline-flex items-center justify-center rounded-lg text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:pointer-events-none disabled:opacity-50 bg-gradient-to-r from-rose-600 to-rose-800 text-white hover:from-rose-500 hover:to-rose-700 h-12 px-4 py-2 shadow-[0_0_20px_rgba(225,29,72,0.3)] hover:shadow-[0_0_30px_rgba(225,29,72,0.5)] tracking-wide"
                  >
                    {isPredicting ? 'Executing Pipeline...' : 'Generate Risk Profile'}
                  </button>
                </form>
              </div>
            </Card>
          </div>

          {/* Right: Results Dashboard */}
          <div className="lg:col-span-8">
            {showResults ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Risk Score */}
                <Card className="col-span-1 md:col-span-2">
                  <div className="p-8">
                    <div className="flex justify-between items-start mb-6">
                      <h2 className="text-xl font-bold tracking-tight text-white">Diagnostic Risk Score</h2>
                      <Badge variant={resultData.prediction === 1 ? 'destructive' : 'success'}>
                        {resultData.risk_level}
                      </Badge>
                    </div>
                    <div className="flex items-baseline gap-2 mb-8">
                      <span className="text-6xl font-extrabold tracking-tighter text-white">{probPercentage}%</span>
                      <span className="text-slate-400 font-medium">/ Probability</span>
                    </div>
                    {/* Gradient Bar */}
                    <div className="relative w-full h-4 bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-600 rounded-full mb-8 shadow-inner">
                      <div 
                        className="absolute top-1/2 -translate-y-1/2 w-6 h-6 bg-white border-4 border-slate-900 rounded-full shadow-lg transition-all duration-1000 ease-out"
                        style={{ left: `calc(${probPercentage}% - 12px)` }}
                      />
                    </div>
                    <div className="bg-slate-950/60 rounded-xl p-5 text-sm text-slate-300 border border-slate-700/50 leading-relaxed">
                      <Info className="inline w-5 h-5 mr-2 text-rose-400 mb-0.5" />
                      The Two-Tier Ensemble calculates a <strong className="text-white text-base">{probPercentage}%</strong> risk of metabolic disorder development based on current clinical metrics, placing the patient in the {resultData.prediction === 1 ? 'high' : 'low'} risk category.
                    </div>
                  </div>
                </Card>

                {/* Metric Breakdown */}
                <Card>
                  <div className="p-6 h-full">
                    <h2 className="text-lg font-semibold tracking-tight text-white mb-6">Biometric Impact</h2>
                    <div className="space-y-6">
                      <MetricRow 
                        title="Fasting Glucose" value={formData.Glucose} unit="mg/dL" icon={<Droplet className="w-4 h-4" />}
                        status={formData.Glucose > 125 ? 'danger' : formData.Glucose > 100 ? 'warning' : 'success'}
                      />
                      <MetricRow 
                        title="Body Mass Index" value={formData.BMI} unit="kg/m²" icon={<User className="w-4 h-4" />}
                        status={formData.BMI > 30 ? 'danger' : formData.BMI > 25 ? 'warning' : 'success'}
                      />
                      <MetricRow 
                        title="Blood Pressure" value={formData.BloodPressure} unit="mmHg" icon={<Heart className="w-4 h-4" />}
                        status={formData.BloodPressure > 130 ? 'danger' : 'success'}
                      />
                    </div>
                  </div>
                </Card>

                {/* Recommendations */}
                <Card>
                  <div className="p-6 h-full flex flex-col">
                    <h2 className="text-lg font-semibold tracking-tight text-white mb-4">Clinical Overview</h2>
                    <p className="text-sm text-slate-400 mb-6 flex-grow">Digital twin simulation generated via Level-2 Meta-Learner (ANN/GRU) evaluation.</p>
                    <div className={`rounded-xl p-5 border backdrop-blur-sm ${resultData.prediction === 1 ? 'bg-rose-950/40 border-rose-500/30' : 'bg-emerald-950/40 border-emerald-500/30'}`}>
                      <div className="flex items-start gap-3">
                        {resultData.prediction === 1 ? <AlertCircle className="w-6 h-6 text-rose-400 mt-0.5" /> : <CheckCircle2 className="w-6 h-6 text-emerald-400 mt-0.5" />}
                        <div>
                          <h4 className={`font-bold text-sm mb-1.5 ${resultData.prediction === 1 ? 'text-rose-300' : 'text-emerald-300'}`}>
                            {resultData.prediction === 1 ? 'Intervention Required' : 'Optimal Baseline'}
                          </h4>
                          <p className={`text-xs leading-relaxed ${resultData.prediction === 1 ? 'text-rose-200/80' : 'text-emerald-200/80'}`}>
                            {resultData.prediction === 1 ? 'Schedule confirmatory Venous HbA1c Lab Panel. Initiate insulin resistance management protocols (≥150 min aerobic exercise/week).' : 'Metabolic markers within optimal threshold (<0.46). Maintain routine screening and current lifestyle parameters.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            ) : (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-slate-400 bg-slate-900/30 backdrop-blur-md rounded-2xl border border-slate-700/50 border-dashed">
                <ActivitySquare className="w-16 h-16 mb-4 text-slate-600 animate-pulse" />
                <p className="text-base font-semibold text-slate-300">System Standby</p>
                <p className="text-sm mt-2 text-slate-500 max-w-sm text-center">Awaiting clinical input to construct digital patient twin and execute Level-2 predictive algorithms.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* PAGE 2: CLINICAL DICTIONARY */}
      <section id="dictionary" className="relative z-10 min-h-screen py-20 px-6 md:px-10 max-w-7xl mx-auto flex flex-col justify-center border-t border-slate-800/60">
        <div className="mb-12 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-4">Clinical Data Dictionary</h2>
          <p className="text-slate-400 text-sm leading-relaxed">Understanding the 8 critical biometric parameters processed by the Level-1 Base Models. Accurate data entry is vital for high-fidelity predictions.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DictCard icon={<Droplet />} title="Glucose" desc="Plasma glucose concentration measured after a 2-hour oral glucose tolerance test. Elevated levels strongly correlate with insulin resistance." />
          <DictCard icon={<User />} title="BMI" desc="Body Mass Index (weight in kg / height in m²). A key metric evaluating tissue mass and establishing baseline metabolic stress." />
          <DictCard icon={<Heart />} title="Blood Pressure" desc="Diastolic blood pressure (mm Hg). Measures the pressure in arteries between heartbeats. Chronic elevation impacts cardiovascular strain." />
          <DictCard icon={<Dna />} title="Pedigree Function" desc="A calculated score representing the genetic likelihood of diabetes based on family history and hereditary metabolic risk." />
          <DictCard icon={<Activity />} title="Insulin" desc="2-Hour serum insulin levels (μU/mL). Evaluates the body's ability to process glucose and detect early-stage beta-cell dysfunction." />
          <DictCard icon={<Layers />} title="Skin Thickness" desc="Triceps skin fold thickness (mm). Used as a biometric indicator to estimate body fat percentage and distribution." />
          <DictCard icon={<Baby />} title="Pregnancies" desc="Number of times the patient has been pregnant. High parity can be associated with increased risk of gestational and Type 2 diabetes." />
          <DictCard icon={<User />} title="Age" desc="Patient's age in years. A critical chronological weight applied across all other biometrics by the neural network." />
        </div>
      </section>

      {/* PAGE 3: ABOUT THE PROJECT & TEAM */}
      <section id="about" className="relative z-10 min-h-[90vh] py-20 px-6 md:px-10 max-w-7xl mx-auto flex flex-col justify-center border-t border-slate-800/60">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Architecture Space */}
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">System Architecture</h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">Designed for clinical-grade accuracy, this pipeline utilizes a specialized ensemble method to eliminate individual model bias.</p>
            </div>
            
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-900/80 border border-slate-700 flex items-center justify-center shrink-0 shadow-lg">
                  <Database className="w-6 h-6 text-cyan-500" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg mb-1">Level-1: Base Models</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">Multiple independent machine learning algorithms (including XGBoost, Random Forests, and SVMs) process the raw clinical data simultaneously to generate Out-of-Fold probability matrices.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-900/80 border border-slate-700 flex items-center justify-center shrink-0 shadow-lg">
                  <Code className="w-6 h-6 text-rose-500" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg mb-1">Level-2: Meta-Learner</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">A Deep Neural Network (ANN/GRU) ingests the Level-1 matrices. By learning how the base models make errors, it dynamically adjusts weights to output a final, highly accurate diagnostic probability.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Dev Team Space */}
          <Card className="p-8 md:p-10 border-slate-700/60 bg-slate-900/70">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-slate-700/50 pb-4">Development & Research</h2>
            
            <div className="space-y-5">
              {/* Udit */}
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-emerald-500/50 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                  <Code className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Udit Narayan Tiwari</h3>
                  <p className="text-xs font-semibold text-emerald-400 mb-1 uppercase tracking-wider">Lead Developer</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Architected the end-to-end stacking ensemble pipeline, FastAPI backend, and React Glassmorphism user interface.
                  </p>
                </div>
              </div>

              {/* Anshika */}
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-purple-500/50 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(168,85,247,0.2)]">
                  <Microscope className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Anshika Singh</h3>
                  <p className="text-xs font-semibold text-purple-400 mb-1 uppercase tracking-wider">Research & Dataset Dev</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Spearheaded clinical data preprocessing, MICE-style imputation, and feature engineering for high-fidelity inputs.
                  </p>
                </div>
              </div>

              {/* Anuja */}
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-amber-500/50 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                  <FileSpreadsheet className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Anuja Bhatnagar</h3>
                  <p className="text-xs font-semibold text-amber-400 mb-1 uppercase tracking-wider">Research & Dataset Dev</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Led statistical analysis, threshold optimization, and comprehensive evaluation of Level-1 model matrices.
                  </p>
                </div>
              </div>

              {/* Mentor */}
              <div className="flex gap-4 items-start pt-2 border-t border-slate-700/50">
                <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-cyan-500/50 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                  <GraduationCap className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Rahul Gupta</h3>
                  <p className="text-xs font-semibold text-cyan-400 mb-1 uppercase tracking-wider">Project Mentor</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Provided critical academic guidance, structural review of the architecture, and technical mentorship.
                  </p>
                </div>
              </div>

            </div>
          </Card>

        </div>
      </section>

    </div>
  );
}

// --- SHADCN-INSPIRED UI COMPONENTS ---

function Card({ className, children }) {
  return (
    <div className={`rounded-2xl border border-slate-700/50 bg-slate-900/60 backdrop-blur-xl shadow-2xl overflow-hidden ${className || ''}`}>
      {children}
    </div>
  );
}

function DictCard({ icon, title, desc }) {
  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/40 backdrop-blur-md p-6 hover:bg-slate-800/60 transition-colors group">
      <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-600 flex items-center justify-center mb-4 text-cyan-400 group-hover:text-rose-400 transition-colors shadow-lg">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
      <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
    </div>
  );
}

function Badge({ variant, children }) {
  const variants = {
    default: "bg-slate-800 text-slate-200",
    success: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.3)]",
    destructive: "bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.3)]",
  };
  return (
    <div className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider transition-colors ${variants[variant] || variants.default}`}>
      {children}
    </div>
  );
}

function Input({ label, placeholder, name, value, onChange }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold tracking-wide text-slate-300 ml-1">{label}</label>
      <input
        type="number" step="any"
        name={name} value={value} onChange={onChange} placeholder={placeholder} required
        className="flex h-11 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2 text-sm text-white shadow-inner transition-colors placeholder:text-slate-600 focus-visible:outline-none focus-visible:border-rose-500 focus-visible:ring-1 focus-visible:ring-rose-500 disabled:opacity-50"
      />
    </div>
  );
}

function MetricRow({ title, value, unit, icon, status }) {
  const statusColors = {
    danger: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
    warning: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    success: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
  };
  return (
    <div className="flex items-center justify-between border-b border-slate-800/60 pb-4 last:border-0 last:pb-0">
      <div className="flex items-center gap-3">
        <div className={`flex items-center justify-center w-9 h-9 rounded-full border ${statusColors[status]}`}>
          {icon}
        </div>
        <h4 className="text-sm font-medium text-slate-200">{title}</h4>
      </div>
      <div className="flex items-baseline gap-1 text-right">
        <span className="font-bold text-lg text-white">{value || '--'}</span>
        <span className="text-xs text-slate-500">{unit}</span>
      </div>
    </div>
  );
}