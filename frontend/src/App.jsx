import { useEffect, useState } from "react";

import {
  Activity,
  AlertTriangle,
  Brain,
  ChevronRight,
  Cpu,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import "./App.css";


const API_URL = "http://127.0.0.1:8000";


const riskData = [
  { time: "08:00", risk: 18 },
  { time: "09:00", risk: 24 },
  { time: "10:00", risk: 31 },
  { time: "11:00", risk: 43 },
  { time: "12:00", risk: 58 },
  { time: "13:00", risk: 72 },
  { time: "14:00", risk: 89 },
];


function App() {

  const [activePage, setActivePage] = useState("Dashboard");

  const [machineData, setMachineData] = useState(null);

  const [backendError, setBackendError] = useState(false);

  const [evaluationResult, setEvaluationResult] = useState(null);


  useEffect(() => {

    fetch(`${API_URL}/predict`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        machine_type: "M",
        air_temperature: 305,
        process_temperature: 315,
        rotational_speed: 1300,
        torque: 60,
        tool_wear: 200,
      }),
    })

      .then((response) => {

        if (!response.ok) {
          throw new Error("Backend request failed");
        }

        return response.json();
      })

      .then((data) => {

        console.log("KIZUNA backend response:", data);

        setMachineData(data);
        setBackendError(false);
      })

      .catch((error) => {

        console.error("Backend connection error:", error);

        setBackendError(true);
      });

  }, []);


  return (

    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            <Sparkles size={22} />
          </div>

          <div>
            <h1>KIZUNA</h1>
            <span>INDUSTRIAL AI</span>
          </div>

        </div>


        <div className="nav-section">

          <p className="nav-title">
            COMMAND CENTER
          </p>


          {/* DASHBOARD */}

          <div
            className={`nav-item ${
              activePage === "Dashboard" ? "active" : ""
            }`}
            onClick={() => setActivePage("Dashboard")}
          >

            <LayoutDashboard size={18} />

            <span>
              Dashboard
            </span>

          </div>


          {/* MACHINES */}

          <div
            className={`nav-item ${
              activePage === "Machines" ? "active" : ""
            }`}
            onClick={() => setActivePage("Machines")}
          >

            <Cpu size={18} />

            <span>
              Machines
            </span>

          </div>


          {/* TEACH KIZUNA */}

          <div
            className={`nav-item ${
              activePage === "Teach KIZUNA" ? "active" : ""
            }`}
            onClick={() => setActivePage("Teach KIZUNA")}
          >

            <Brain size={18} />

            <span>
              Teach KIZUNA
            </span>

          </div>


          {/* TRAINEE SIMULATOR */}

          <div
            className={`nav-item ${
              activePage === "Trainee Simulator"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setActivePage("Trainee Simulator")
            }
          >

            <GraduationCap size={18} />

            <span>
              Trainee Simulator
            </span>

          </div>


          {/* EXPERTISE REPORT */}

          <div
            className={`nav-item ${
              activePage === "Expertise Report"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setActivePage("Expertise Report")
            }
          >

            <ShieldCheck size={18} />

            <span>
              Expertise Report
            </span>

          </div>

        </div>


        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <div
            className={`nav-item ${
              activePage === "Settings"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setActivePage("Settings")
            }
          >

            <Settings size={18} />

            <span>
              Settings
            </span>

          </div>


          <div className="system-status">

            <div className="status-dot"></div>

            <div>

              <strong>
                System Online
              </strong>

              <span>
                All services operational
              </span>

            </div>

          </div>

        </div>

      </aside>


      {/* MAIN */}

      <main className="main">


        {/* HEADER */}

        <header className="topbar">

          <div>

            <p className="eyebrow">
              INDUSTRIAL INTELLIGENCE PLATFORM
            </p>

            <h2>
              {activePage === "Dashboard"
                ? "Command Center"
                : activePage}
            </h2>

          </div>


          <div className="topbar-right">

            <div className="live-status">

              <span className="live-dot"></span>

              LIVE

            </div>


            <div className="avatar">
              KS
            </div>

          </div>

        </header>


        {/* BACKEND ERROR */}

        {backendError && (

          <div className="backend-error">

            ⚠️ Unable to connect to KIZUNA AI backend.
            Please make sure FastAPI is running on port 8000.

          </div>

        )}


        {/* PAGE ROUTING */}

        {activePage === "Dashboard" && (

          <DashboardPage
            machineData={machineData}
            setActivePage={setActivePage}
          />

        )}


        {activePage === "Machines" && (

          <MachinesPage
            onBack={() =>
              setActivePage("Dashboard")
            }
          />

        )}


        {activePage === "Teach KIZUNA" && (

          <TeachKizunaPage
            onBack={() =>
              setActivePage("Dashboard")
            }
          />

        )}


        {activePage === "Trainee Simulator" && (

          <TraineeSimulatorPage
            onBack={() =>
              setActivePage("Dashboard")
            }
            onEvaluation={(result) =>
              setEvaluationResult(result)
            }
          />

        )}


        {activePage === "Expertise Report" && (

          <ExpertiseReportPage
            onBack={() =>
              setActivePage("Dashboard")
            }
            evaluationResult={evaluationResult}
          />

        )}


        {activePage === "Settings" && (

          <SettingsPage
            onBack={() =>
              setActivePage("Dashboard")
            }
          />

        )}

      </main>

    </div>

  );
}


/* =====================================================
   DASHBOARD
===================================================== */

function DashboardPage({
  machineData,
  setActivePage,
}) {

  return (

    <>

      {/* HERO */}

      <section className="hero">

        <div className="hero-content">

          <div className="hero-label">

            <Activity size={15} />

            REAL-TIME INDUSTRIAL INTELLIGENCE

          </div>


          <h3>

            Preserve expertise.

            <br />

            <span>
              Transfer intelligence.
            </span>

          </h3>


          <p>

            KIZUNA combines machine intelligence with
            expert decision patterns to help the next
            generation of technicians think like
            experienced professionals.

          </p>


          <button
            className="primary-button"
            onClick={() =>
              setActivePage("Machines")
            }
          >

            Open Machine Monitor

            <ChevronRight size={17} />

          </button>

        </div>


        <div className="hero-visual">

          <div className="brain-ring ring-one"></div>

          <div className="brain-ring ring-two"></div>


          <div className="brain-core">

            <Brain size={42} />

          </div>


          <div className="floating-card card-machine">

            <Cpu size={16} />

            <div>

              <span>
                Machine M-07
              </span>

              <strong>

                {machineData
                  ? `${machineData.failure_risk}% Risk`
                  : "Analyzing..."}

              </strong>

            </div>

          </div>


          <div className="floating-card card-expert">

            <ShieldCheck size={16} />

            <div>

              <span>
                Expert Alignment
              </span>

              <strong>
                91.8%
              </strong>

            </div>

          </div>

        </div>

      </section>


      {/* STATS */}

      <section className="stats-grid">

        <StatCard
          icon={<Cpu />}
          label="Connected Machines"
          value="12"
          change="+2 this month"
        />


        <StatCard
          icon={<AlertTriangle />}
          label="Active Alerts"
          value="02"
          change="1 critical"
          danger
        />


        <StatCard
          icon={<Brain />}
          label="Expert Rules"
          value="24"
          change="+5 this week"
        />


        <StatCard
          icon={<GraduationCap />}
          label="Trainees Evaluated"
          value="38"
          change="+12 this week"
        />

      </section>


      {/* CONTENT GRID */}

      <section className="content-grid">


        {/* RISK PANEL */}

        <div className="panel risk-panel">

          <div className="panel-header">

            <div>

              <p className="panel-label">
                PREDICTIVE MAINTENANCE
              </p>

              <h3>
                Machine Risk Trend
              </h3>

            </div>


            <div className="machine-badge">
              M-07
            </div>

          </div>


          <div className="risk-summary">

            <div>

              <span>
                Current Failure Risk
              </span>

              <strong>

                {machineData
                  ? `${machineData.failure_risk}%`
                  : "--"}

              </strong>

            </div>


            <div className="critical-badge">

              {machineData
                ? machineData.risk_level.toUpperCase()
                : "ANALYZING"}

            </div>

          </div>


          <div className="chart">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <AreaChart data={riskData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="time"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  domain={[0, 100]}
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="risk"
                  strokeWidth={3}
                  fillOpacity={0.12}
                />

              </AreaChart>

            </ResponsiveContainer>

          </div>

        </div>


        {/* MACHINE STATUS */}

        <div className="panel machine-panel">

          <div className="panel-header">

            <div>

              <p className="panel-label">
                MACHINE INTELLIGENCE
              </p>

              <h3>
                Machine M-07
              </h3>

            </div>


            <div className="machine-icon">

              <Gauge size={21} />

            </div>

          </div>


          <div className="machine-status">

            <div className="status-circle">

              <span>

                {machineData
                  ? `${machineData.failure_risk}%`
                  : "--"}

              </span>

              <small>
                RISK
              </small>

            </div>


            <div>

              <span className="muted">
                Predicted Fault
              </span>

              <h4>

                {machineData
                  ? machineData.fault
                  : "Loading prediction..."}

              </h4>


              <div className="prediction">

                <TrendingUp size={15} />

                Risk increasing rapidly

              </div>

            </div>

          </div>


          <div className="sensor-list">

            <Sensor
              label="Air Temperature"
              value="305 °C"
            />

            <Sensor
              label="Process Temperature"
              value="315 °C"
            />

            <Sensor
              label="Rotational Speed"
              value="1300 RPM"
            />

            <Sensor
              label="Torque"
              value="60 Nm"
            />

            <Sensor
              label="Tool Wear"
              value="200 min"
            />

          </div>


          <button
            className="secondary-button"
            onClick={() =>
              setActivePage("Machines")
            }
          >

            View Machine Details

            <ChevronRight size={16} />

          </button>

        </div>

      </section>


      {/* EXPERTISE */}

      <section className="expertise-panel">

        <div className="expertise-left">

          <div className="panel-label">
            KNOWLEDGE TRANSFER
          </div>

          <h3>
            Expertise Alignment
          </h3>

          <p>

            Measure how closely trainee decisions
            match the reasoning patterns of
            experienced technicians.

          </p>


          <button
            className="secondary-button"
            onClick={() =>
              setActivePage("Expertise Report")
            }
          >

            Open Expertise Report

            <ChevronRight size={16} />

          </button>

        </div>


        <div className="alignment-score">

          <div className="score-ring">

            <div>

              <strong>
                91.8
              </strong>

              <span>
                %
              </span>

            </div>

          </div>


          <p>
            EXPERT-ALIGNED
          </p>

        </div>


        <div className="alignment-breakdown">

          <ScoreBar
            label="Decision Match"
            value="100%"
            width="100%"
          />

          <ScoreBar
            label="Action Match"
            value="100%"
            width="100%"
          />

          <ScoreBar
            label="Reasoning Match"
            value="72.7%"
            width="72.7%"
          />

        </div>

      </section>


      <footer>

        <span>
          KIZUNA AI • INDUSTRIAL EXPERTISE TRANSFER
        </span>

        <span>
          Prototype v1.0
        </span>

      </footer>

    </>

  );
}


/* =====================================================
   MACHINES PAGE
===================================================== */

function MachinesPage({ onBack }) {

  const [machineData, setMachineData] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(false);


  useEffect(() => {

    fetch(`${API_URL}/predict`, {

      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({

        machine_type: "M",

        air_temperature: 305,

        process_temperature: 315,

        rotational_speed: 1300,

        torque: 60,

        tool_wear: 200,

      }),

    })

      .then((response) => {

        if (!response.ok) {
          throw new Error("Prediction failed");
        }

        return response.json();

      })

      .then((data) => {

        setMachineData(data);

        setLoading(false);

      })

      .catch((err) => {

        console.error(err);

        setError(true);

        setLoading(false);

      });

  }, []);


  if (loading) {

    return (

      <div className="machines-page">

        <div className="loading-box">

          <Brain size={32} />

          <h2>
            Analyzing Machine M-07...
          </h2>

          <p>
            KIZUNA AI is analyzing machine sensor data.
          </p>

        </div>

      </div>

    );

  }


  if (error) {

    return (

      <div className="machines-page">

        <div className="loading-box">

          <AlertTriangle size={32} />

          <h2>
            Backend Connection Failed
          </h2>

          <p>
            Make sure your FastAPI backend is running
            on port 8000.
          </p>


          <button
            className="primary-button"
            onClick={onBack}
          >

            <ChevronRight
              size={16}
              style={{
                transform: "rotate(180deg)",
              }}
            />

            Back to Dashboard

          </button>

        </div>

      </div>

    );

  }


  return (

    <div className="machines-page">

      <div className="page-heading">

        <div>

          <p className="eyebrow">
            PREDICTIVE MAINTENANCE
          </p>

          <h2>
            Machine Monitor
          </h2>

          <p>
            Real-time machine health and AI failure prediction.
          </p>

        </div>


        <div className="machine-live">

          <span className="live-dot"></span>

          MACHINE ONLINE

        </div>

      </div>


      <div className="machine-overview">

        <div className="machine-overview-left">

          <div className="large-machine-icon">

            <Cpu size={30} />

          </div>


          <div>

            <span className="panel-label">
              INDUSTRIAL MACHINE
            </span>

            <h3>
              Machine M-07
            </h3>

            <p>
              Machine Type: {machineData?.machine_type || "M"}
            </p>

          </div>

        </div>


        <div className="risk-display">

          <span>
            FAILURE RISK
          </span>

          <strong>
            {machineData?.failure_risk}%
          </strong>

          <div className="critical-badge">

            {machineData?.risk_level?.toUpperCase()}

          </div>

        </div>

      </div>


      <div className="machine-sensors">

        <SensorCard
          icon={<Activity size={20} />}
          label="Air Temperature"
          value="305 °C"
        />

        <SensorCard
          icon={<TrendingUp size={20} />}
          label="Process Temperature"
          value="315 °C"
        />

        <SensorCard
          icon={<Gauge size={20} />}
          label="Rotational Speed"
          value="1300 RPM"
        />

        <SensorCard
          icon={<Activity size={20} />}
          label="Torque"
          value="60 Nm"
        />

        <SensorCard
          icon={<Wrench size={20} />}
          label="Tool Wear"
          value="200 min"
        />

      </div>


      <div className="machine-analysis">


        <div className="analysis-card">

          <div className="analysis-header">

            <Brain size={22} />

            <div>

              <span className="panel-label">
                KIZUNA AI ANALYSIS
              </span>

              <h3>
                Predicted Fault
              </h3>

            </div>

          </div>


          <div className="fault-box">

            <AlertTriangle size={24} />

            <div>

              <strong>
                {machineData?.fault}
              </strong>

              <p>

                AI detected a high probability of
                machine failure based on current
                sensor conditions.

              </p>

            </div>

          </div>

        </div>


        <div className="analysis-card">

          <div className="analysis-header">

            <ShieldCheck size={22} />

            <div>

              <span className="panel-label">
                MAINTENANCE GUIDANCE
              </span>

              <h3>
                Recommended Action
              </h3>

            </div>

          </div>


          <div className="recommendation-box">

            <Wrench size={22} />

            <p>
              {machineData?.recommendation}
            </p>

          </div>

        </div>

      </div>


      <div className="expert-match-panel">

        <div>

          <span className="panel-label">
            EXPERT KNOWLEDGE ENGINE
          </span>

          <h3>
            Expert Knowledge Matches
          </h3>

          <p>

            KIZUNA compares machine conditions with
            patterns captured from experienced technicians.

          </p>

        </div>


        <div className="match-count">

          <strong>
            {machineData?.expert_knowledge_match?.length || 0}
          </strong>

          <span>
            Matching Rules
          </span>

        </div>

      </div>


      <button
        className="secondary-button back-button"
        onClick={onBack}
      >

        <ChevronRight
          size={16}
          style={{
            transform: "rotate(180deg)",
          }}
        />

        Back to Dashboard

      </button>

    </div>

  );
}


/* =====================================================
   TEACH KIZUNA
===================================================== */

function TeachKizunaPage({ onBack }) {
  const [form, setForm] = useState({
    machine_type: "M",
    condition: "",
    symptoms: "",
    fault: "",
    action: "",
    reasoning: "",
  });

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const teachKizuna = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/knowledge`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          machine_type: form.machine_type,
          condition: form.condition,
          symptoms: form.symptoms
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          fault: form.fault,
          action: form.action,
          reasoning: form.reasoning,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save expert knowledge");
      }

      const data = await response.json();

      console.log("KIZUNA knowledge saved:", data);

      setMessage(
        "✓ Expert knowledge successfully added to KIZUNA."
      );

      setForm({
        machine_type: "M",
        condition: "",
        symptoms: "",
        fault: "",
        action: "",
        reasoning: "",
      });
    } catch (error) {
      console.error(error);

      setMessage(
        "⚠️ Could not save knowledge. Check that FastAPI is running."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="module-page teach-page">

      {/* PAGE HEADER */}
      <div className="teach-header">
        <p className="eyebrow">KNOWLEDGE CAPTURE</p>

        <h2>Teach KIZUNA</h2>

        <p>
          Capture expert knowledge, maintenance rules,
          symptoms and technician reasoning.
        </p>
      </div>

      {/* FORM CARD */}
      <div className="teach-form-wrapper">

        <div className="teach-form-card">

          <div className="teach-form-title">
            <Brain size={28} />

            <div>
              <span className="panel-label">
                EXPERT KNOWLEDGE ENGINE
              </span>

              <h3>Teach an Expert Rule</h3>
            </div>
          </div>

          <form
            className="teach-form"
            onSubmit={teachKizuna}
          >

            {/* MACHINE TYPE */}
            <div className="form-group">
              <label>Machine Type</label>

              <select
                name="machine_type"
                value={form.machine_type}
                onChange={handleChange}
              >
                <option value="L">L — Low</option>
                <option value="M">M — Medium</option>
                <option value="H">H — High</option>
              </select>
            </div>

            {/* CONDITION */}
            <div className="form-group">
              <label>Machine Condition</label>

              <input
                type="text"
                name="condition"
                value={form.condition}
                onChange={handleChange}
                placeholder="Example: High vibration during operation"
                required
              />
            </div>

            {/* SYMPTOMS */}
            <div className="form-group">
              <label>Symptoms</label>

              <input
                type="text"
                name="symptoms"
                value={form.symptoms}
                onChange={handleChange}
                placeholder="High vibration, abnormal noise, reduced stability"
                required
              />

              <span className="form-hint">
                Separate multiple symptoms with commas.
              </span>
            </div>

            {/* FAULT */}
            <div className="form-group">
              <label>Suspected Fault</label>

              <input
                type="text"
                name="fault"
                value={form.fault}
                onChange={handleChange}
                placeholder="Example: Bearing Degradation"
                required
              />
            </div>

            {/* ACTION */}
            <div className="form-group">
              <label>Recommended Action</label>

              <input
                type="text"
                name="action"
                value={form.action}
                onChange={handleChange}
                placeholder="Example: Inspect bearing lubrication and alignment"
                required
              />
            </div>

            {/* REASONING */}
            <div className="form-group">
              <label>Expert Reasoning</label>

              <textarea
                name="reasoning"
                value={form.reasoning}
                onChange={handleChange}
                placeholder="Explain how an experienced technician recognizes this condition and why this action is recommended..."
                rows="5"
                required
              />
            </div>

            {/* SUBMIT */}
            <div className="teach-submit-row">
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                <Brain size={17} />

                {saving
                  ? "Teaching KIZUNA..."
                  : "Teach KIZUNA"}
              </button>
            </div>

          </form>

          {/* MESSAGE */}
          {message && (
            <div
              className={
                message.startsWith("✓")
                  ? "teach-success"
                  : "teach-error"
              }
            >
              {message}
            </div>
          )}

        </div>

      </div>

      {/* BACK BUTTON */}
      <button
        className="secondary-button back-button"
        onClick={onBack}
      >
        <ChevronRight
          size={16}
          style={{
            transform: "rotate(180deg)",
          }}
        />

        Back to Dashboard
      </button>

    </div>
  );
}


/* =====================================================
   TRAINEE SIMULATOR
===================================================== */

function TraineeSimulatorPage({
  onBack,
  onEvaluation,
}) {

  const [trainingCase, setTrainingCase] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [fault, setFault] =
    useState("");

  const [action, setAction] =
    useState("");

  const [reasoning, setReasoning] =
    useState("");

  const [result, setResult] =
    useState(null);

  const [submitting, setSubmitting] =
    useState(false);


  const loadCase = async () => {

    setLoading(true);

    setResult(null);

    setFault("");

    setAction("");

    setReasoning("");


    try {

      const response =
        await fetch(`${API_URL}/training-case`);

      if (!response.ok) {
        throw new Error("Failed");
      }

      const data =
        await response.json();

      setTrainingCase(data);

    }

    catch (error) {

      console.error(error);

    }

    finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadCase();

  }, []);


  const evaluate = async (e) => {

    e.preventDefault();

    setSubmitting(true);


    try {

      const response =
        await fetch(`${API_URL}/evaluate`, {

          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
  case_id: trainingCase.case_id,
  fault,
  action,
  reasoning,
}),

        });


      if (!response.ok) {
        throw new Error("Evaluation failed");
      }


      const data =
        await response.json();

      setResult(data);

      onEvaluation(data);

    }

    catch (error) {

      console.error(error);

      setResult({
        error:
          "Evaluation failed. Make sure FastAPI is running.",
      });

    }

    finally {

      setSubmitting(false);

    }

  };


  if (loading) {

    return (

      <div className="machines-page">

        <div className="loading-box">

          <GraduationCap size={32} />

          <h2>
            Creating Training Scenario...
          </h2>

          <p>
            KIZUNA is selecting an expert knowledge case.
          </p>

        </div>

      </div>

    );

  }


  if (!trainingCase) {

    return (

      <div className="machines-page">

        <div className="loading-box">

          <AlertTriangle size={32} />

          <h2>
            Could Not Load Training Case
          </h2>

          <button
            className="primary-button"
            onClick={loadCase}
          >
            Try Again
          </button>

        </div>

      </div>

    );

  }


  return (

    <div className="machines-page">

      <div className="page-heading">

        <div>

          <p className="eyebrow">
            KNOWLEDGE TRANSFER
          </p>

          <h2>
            Trainee Simulator
          </h2>

          <p>
            Solve realistic machine scenarios and compare
            your reasoning with an experienced technician.
          </p>

        </div>

      </div>


      <div className="training-case-panel">

        <div className="analysis-header">

          <GraduationCap size={25} />

          <div>

            <span className="panel-label">
              TRAINING CASE #{trainingCase.case_id}
            </span>

            <h3>
              Machine {trainingCase.machine_type}
            </h3>

          </div>

        </div>


        <div className="fault-box">

          <Activity size={24} />

          <div>

            <strong>
              Machine Scenario
            </strong>

            <p>
              {trainingCase.scenario}
            </p>

          </div>

        </div>


        <div className="symptoms-box">

          <span className="panel-label">
            OBSERVED SYMPTOMS
          </span>

          <ul>

            {trainingCase.symptoms.map(
              (symptom, index) => (

                <li key={index}>
                  {symptom}
                </li>

              )
            )}

          </ul>

        </div>


        <div className="question-box">

          <strong>
            {trainingCase.question}
          </strong>

        </div>


        <form
          className="teach-form"
          onSubmit={evaluate}
        >

          <label>

            Your Suspected Fault

            <input
              value={fault}
              onChange={(e) =>
                setFault(e.target.value)
              }
              placeholder="What fault do you suspect?"
              required
            />

          </label>


          <label>

            Your Recommended Action

            <input
              value={action}
              onChange={(e) =>
                setAction(e.target.value)
              }
              placeholder="What would you inspect or do first?"
              required
            />

          </label>


          <label>

            Your Reasoning

            <textarea
              value={reasoning}
              onChange={(e) =>
                setReasoning(e.target.value)
              }
              placeholder="Explain why you made this decision..."
              rows="5"
              required
            />

          </label>


          <button
            type="submit"
            className="primary-button"
            disabled={submitting}
          >

            <Brain size={17} />

            {submitting
              ? "Evaluating..."
              : "Evaluate My Reasoning"}

          </button>

        </form>


        {result && !result.error && (

          <div className="evaluation-result">

            <div className="score-ring">

              <div>

                <strong>
                  {result.expertise_alignment_score}
                </strong>

                <span>
                  %
                </span>

              </div>

            </div>


            <h3>
              {result.level}
            </h3>


            <div className="evaluation-metrics">

              <ScoreBar
                label="Decision Match"
                value={`${result.decision_match}%`}
                width={`${result.decision_match}%`}
              />

              <ScoreBar
                label="Action Match"
                value={`${result.action_match}%`}
                width={`${result.action_match}%`}
              />

              <ScoreBar
                label="Reasoning Match"
                value={`${result.reasoning_match}%`}
                width={`${result.reasoning_match}%`}
              />

            </div>


            <div className="feedback-box">

              <h4>
                KIZUNA Feedback
              </h4>


              {result.strengths?.map(
                (item, index) => (

                  <p key={index}>
                    ✓ {item}
                  </p>

                )
              )}


              {result.knowledge_gaps?.map(
                (item, index) => (

                  <p key={`gap-${index}`}>
                    ⚠ {item}
                  </p>

                )
              )}

            </div>

          </div>

        )}


        {result?.error && (

          <div className="backend-error">
            ⚠️ {result.error}
          </div>

        )}

      </div>


      <div className="training-actions">

        <button
          className="secondary-button"
          onClick={loadCase}
        >
          <Sparkles size={16} />
          New Training Case
        </button>


        <button
          className="secondary-button"
          onClick={onBack}
        >

          <ChevronRight
            size={16}
            style={{
              transform: "rotate(180deg)",
            }}
          />

          Back to Dashboard

        </button>

      </div>

    </div>

  );
}


/* =====================================================
   EXPERTISE REPORT
===================================================== */

function ExpertiseReportPage({
  onBack,
  evaluationResult,
}) {

  return (

    <div className="machines-page">

      <div className="page-heading">

        <div>

          <p className="eyebrow">
            PERFORMANCE INTELLIGENCE
          </p>

          <h2>
            Expertise Report
          </h2>

          <p>
            Analyze trainee performance, expertise alignment,
            decision quality and knowledge gaps.
          </p>

        </div>

      </div>


      <div className="expertise-panel">

        <div className="expertise-left">

          <div className="panel-label">
            TRAINEE PERFORMANCE
          </div>

          <h3>
            Expertise Alignment
          </h3>

          <p>

            KIZUNA measures how closely a trainee's
            decisions, actions and reasoning align with
            captured expert knowledge.

          </p>

        </div>


        <div className="alignment-score">

          <div className="score-ring">

            <div>

              <strong>

                {evaluationResult
                  ? evaluationResult.expertise_alignment_score
                  : "91.8"}

              </strong>

              <span>
                %
              </span>

            </div>

          </div>


          <p>

            {evaluationResult
              ? evaluationResult.level.toUpperCase()
              : "EXPERT-ALIGNED"}

          </p>

        </div>


        <div className="alignment-breakdown">

          <ScoreBar
            label="Decision Match"
            value={
              evaluationResult
                ? `${evaluationResult.decision_match}%`
                : "100%"
            }
            width={
              evaluationResult
                ? `${evaluationResult.decision_match}%`
                : "100%"
            }
          />


          <ScoreBar
            label="Action Match"
            value={
              evaluationResult
                ? `${evaluationResult.action_match}%`
                : "100%"
            }
            width={
              evaluationResult
                ? `${evaluationResult.action_match}%`
                : "100%"
            }
          />


          <ScoreBar
            label="Reasoning Match"
            value={
              evaluationResult
                ? `${evaluationResult.reasoning_match}%`
                : "72.7%"
            }
            width={
              evaluationResult
                ? `${evaluationResult.reasoning_match}%`
                : "72.7%"
            }
          />

        </div>

      </div>


      {evaluationResult && (

        <div className="expert-match-panel">

          <div>

            <span className="panel-label">
              LATEST EVALUATION
            </span>

            <h3>
              Expert Reference
            </h3>

            <p>
              Expected fault: {evaluationResult.expert_fault}
            </p>

            <p>
              Recommended action: {evaluationResult.expert_action}
            </p>

          </div>


          <div className="match-count">

            <strong>
              {evaluationResult.knowledge_gaps?.length || 0}
            </strong>

            <span>
              Knowledge Gaps
            </span>

          </div>

        </div>

      )}


      <button
        className="secondary-button back-button"
        onClick={onBack}
      >

        <ChevronRight
          size={16}
          style={{
            transform: "rotate(180deg)",
          }}
        />

        Back to Dashboard

      </button>

    </div>

  );
}


/* =====================================================
   SETTINGS
===================================================== */

function SettingsPage({ onBack }) {

  return (

    <div className="machines-page">

      <div className="loading-box">

        <Settings size={32} />

        <h2>
          KIZUNA Settings
        </h2>

        <p>
          System configuration and platform settings
          will be available here.
        </p>


        <button
          className="primary-button"
          onClick={onBack}
        >

          <ChevronRight
            size={16}
            style={{
              transform: "rotate(180deg)",
            }}
          />

          Back to Dashboard

        </button>

      </div>

    </div>

  );
}


/* =====================================================
   SENSOR CARD
===================================================== */

function SensorCard({
  icon,
  label,
  value,
}) {

  return (

    <div className="sensor-card">

      <div className="sensor-card-icon">
        {icon}
      </div>


      <div>

        <span>
          {label}
        </span>

        <strong>
          {value}
        </strong>

      </div>

    </div>

  );
}


/* =====================================================
   STAT CARD
===================================================== */

function StatCard({
  icon,
  label,
  value,
  change,
  danger,
}) {

  return (

    <div className="stat-card">

      <div
        className={`stat-icon ${
          danger ? "danger" : ""
        }`}
      >

        {icon}

      </div>


      <div className="stat-info">

        <span>
          {label}
        </span>

        <strong>
          {value}
        </strong>

        <small>
          {change}
        </small>

      </div>

    </div>

  );
}


/* =====================================================
   SENSOR
===================================================== */

function Sensor({
  label,
  value,
}) {

  return (

    <div className="sensor">

      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>

    </div>

  );
}


/* =====================================================
   SCORE BAR
===================================================== */

function ScoreBar({
  label,
  value,
  width,
}) {

  return (

    <div className="score-bar">

      <div className="score-label">

        <span>
          {label}
        </span>

        <strong>
          {value}
        </strong>

      </div>


      <div className="bar-track">

        <div
          className="bar-fill"
          style={{
            width: width,
          }}
        ></div>

      </div>

    </div>

  );
}


export default App;