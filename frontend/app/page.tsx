"use client";

import { useState, useEffect } from "react";

// Live backend URL, with localhost as a fallback for local development.
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

const HISTORY_KEY = "fraud_transaction_history";

const sampleTransaction = {
  Time: 100000,
  Amount: 149.62,
  V1: -1.3598,
  V2: -0.0728,
  V3: 2.5363,
  V4: 1.3782,
  V5: -0.3383,
  V6: 0.4624,
  V7: 0.2396,
  V8: 0.0987,
  V9: 0.3638,
  V10: 0.0908,
  V11: -0.5516,
  V12: -0.6178,
  V13: -0.9914,
  V14: -0.3112,
  V15: 1.4682,
  V16: -0.4704,
  V17: 0.2079,
  V18: 0.0258,
  V19: 0.4039,
  V20: 0.2514,
  V21: -0.0183,
  V22: 0.2778,
  V23: -0.1105,
  V24: 0.0669,
  V25: 0.1285,
  V26: -0.1891,
  V27: 0.1336,
  V28: -0.0211,
};

type PredictionResult = {
  fraud_prediction: number;
  fraud_status: string;
  fraud_probability: number;
  threshold: number;
  anomaly_detected: boolean;
  anomaly_status: string;
};

type HistoryItem = PredictionResult & {
  id: number;
  amount: number;
  analyzedAt: string;
};

export default function Home() {
  const [amount, setAmount] = useState("149.62");
  const [time, setTime] = useState("100000");

  const [result, setResult] =
    useState<PredictionResult | null>(null);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  // Load saved transaction history.
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem(HISTORY_KEY);

      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch {
      console.error("Could not load transaction history.");
    }

    setReady(true);
  }, []);

  // Save transaction history whenever it changes.
  useEffect(() => {
    if (ready) {
      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(history)
      );
    }
  }, [history, ready]);

  // Send transaction data to the FastAPI backend.
  async function analyzeTransaction() {
    setLoading(true);
    setError("");
    setResult(null);

    const transaction = {
      ...sampleTransaction,
      Amount: Number(amount),
      Time: Number(time),
    };

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transaction),
      });

      if (!response.ok) {
        throw new Error(
          `Backend returned an error: ${response.status}`
        );
      }

      const data: PredictionResult = await response.json();

      setResult(data);

      const newRecord: HistoryItem = {
        ...data,
        id: Date.now(),
        amount: Number(amount),
        analyzedAt: new Date().toLocaleString(),
      };

      setHistory((previous) => [
        newRecord,
        ...previous,
      ]);
    } catch (err) {
      console.error("Prediction error:", err);

      setError(
        "Could not connect to the backend. The server may be starting up. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // Clear saved transaction history.
  function clearHistory() {
    setHistory([]);
  }

  const probability = result
    ? result.fraud_probability * 100
    : 0;

  const fraudCount = history.filter(
    (item) => item.fraud_prediction === 1
  ).length;

  const normalCount = history.length - fraudCount;

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}

        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#0c1423] p-6 lg:block">

          <div className="mb-12 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold">
              F
            </div>

            <div>
              <h1 className="text-lg font-bold">
                FraudGuard
              </h1>
              <p className="text-xs text-slate-400">
                Detection System
              </p>
            </div>
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            <a
              href="#"
              className="block rounded-xl bg-blue-600/15 px-4 py-3 text-sm text-blue-400"
            >
              ◈ Dashboard
            </a>

            <a
              href="#detection"
              className="block rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5"
            >
              ⌕ Fraud Detection
            </a>

            <a
              href="#analytics"
              className="block rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5"
            >
              ▥ Model Analytics
            </a>

            <a
              href="#history"
              className="block rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5"
            >
              ◷ Transaction History
            </a>

            <a
              href="#models"
              className="block rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5"
            >
              ◉ ML Models
            </a>
          </nav>

          <div className="mt-16 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <p className="text-sm font-semibold text-blue-400">
              System Status
            </p>

            <p className="mt-3 text-xs text-slate-400">
              Backend available when API is running
            </p>
          </div>

        </aside>

        {/* MAIN DASHBOARD */}

        <section className="min-w-0 flex-1 p-5 md:p-8 lg:p-10">

          {/* HEADER */}

          <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-sm text-slate-400">
                Overview / Dashboard
              </p>

              <h1 className="text-2xl font-bold md:text-3xl">
                Fraud Detection Dashboard
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Monitor transactions and identify suspicious activity.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111b2c] px-4 py-3">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              <span className="text-sm text-slate-300">
                ML System
              </span>
            </div>
          </header>

          {/* PERFORMANCE CARDS */}

          <section className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {[
              {
                label: "Model Accuracy",
                value: "99.91%",
                note: "Random Forest · Test set",
              },
              {
                label: "Fraud Precision",
                value: "72%",
                note: "Final test evaluation",
              },
              {
                label: "Fraud Recall",
                value: "81%",
                note: "Final test evaluation",
              },
              {
                label: "Fraud F1 Score",
                value: "76%",
                note: "Final test evaluation",
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-white/10 bg-[#111b2c] p-5"
              >
                <p className="text-sm text-slate-400">
                  {card.label}
                </p>

                <h2 className="mt-4 text-3xl font-bold">
                  {card.value}
                </h2>

                <p className="mt-2 text-xs text-slate-400">
                  {card.note}
                </p>
              </div>
            ))}

          </section>

          {/* TRANSACTION ANALYSIS */}

          <section
            id="detection"
            className="mb-10 grid gap-6 xl:grid-cols-2"
          >

            {/* INPUT FORM */}

            <div className="rounded-2xl border border-white/10 bg-[#111b2c] p-6">

              <h2 className="text-xl font-bold">
                Transaction Analysis
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Enter transaction details to check for potential fraud.
              </p>

              <div className="mt-6 space-y-5">

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Transaction Amount
                  </label>

                  <div className="flex items-center rounded-xl border border-white/10 bg-[#0b1321] px-4">
                    <span className="text-slate-400">₹</span>

                    <input
                      type="number"
                      min="0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-transparent px-3 py-4 text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Transaction Time
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b1321] px-4 py-4 text-white outline-none"
                  />

                  <p className="mt-2 text-xs text-slate-500">
                    Seconds elapsed from the dataset&apos;s first transaction.
                  </p>
                </div>

                <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                  <p className="text-sm font-medium text-blue-400">
                    Demo transaction
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    Fixed PCA features are used for this sample.
                    Only amount and time are editable. This is not
                    a live payment-processing system.
                  </p>
                </div>

                <button
                  onClick={analyzeTransaction}
                  disabled={
                    loading ||
                    !amount ||
                    !time ||
                    !Number.isFinite(Number(amount)) ||
                    !Number.isFinite(Number(time)) ||
                    Number(amount) < 0 ||
                    Number(time) < 0
                  }
                  className="w-full rounded-xl bg-blue-600 px-5 py-4 font-semibold transition hover:bg-blue-500 disabled:opacity-50"
                >
                  {loading
                    ? "Analyzing Transaction..."
                    : "Analyze Transaction →"}
                </button>

                {error && (
                  <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                  </p>
                )}

              </div>
            </div>

            {/* PREDICTION RESULTS */}

            <div className="rounded-2xl border border-white/10 bg-[#111b2c] p-6">

              <h2 className="text-xl font-bold">
                Prediction Results
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Machine learning model output
              </p>

              {!result && !loading && (
                <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-500/10 text-3xl text-blue-400">
                    ◈
                  </div>

                  <h3 className="text-lg font-semibold">
                    Awaiting Analysis
                  </h3>

                  <p className="mt-2 max-w-xs text-sm text-slate-400">
                    Submit a transaction to see its prediction.
                  </p>
                </div>
              )}

              {loading && (
                <div className="flex min-h-[350px] items-center justify-center">
                  <p className="animate-pulse text-blue-400">
                    Analyzing transaction...
                  </p>
                </div>
              )}

              {result && (
                <div className="mt-8 space-y-6">

                  {/* FRAUD STATUS */}

                  <div
                    className={`rounded-xl border p-5 ${
                      result.fraud_prediction === 1
                        ? "border-red-500/30 bg-red-500/10"
                        : "border-green-500/30 bg-green-500/10"
                    }`}
                  >
                    <p className="text-sm text-slate-400">
                      Fraud Detection Status
                    </p>

                    <h3
                      className={`mt-2 text-2xl font-bold ${
                        result.fraud_prediction === 1
                          ? "text-red-400"
                          : "text-green-400"
                      }`}
                    >
                      {result.fraud_status}
                    </h3>

                    <p className="mt-2 text-sm text-slate-400">
                      Fraud probability: {probability.toFixed(2)}%
                    </p>
                  </div>

                  {/* FRAUD PROBABILITY */}

                  <div>
                    <div className="mb-3 flex justify-between text-sm">
                      <span className="text-slate-400">
                        Fraud Probability
                      </span>

                      <span className="font-semibold">
                        {probability.toFixed(2)}%
                      </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-700">
                      <div
                        className={`h-full rounded-full ${
                          result.fraud_prediction === 1
                            ? "bg-red-500"
                            : "bg-green-500"
                        }`}
                        style={{
                          width: `${Math.min(probability, 100)}%`,
                        }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Detection threshold:{" "}
                      {(result.threshold * 100).toFixed(1)}%
                    </p>
                  </div>

                  {/* ANOMALY STATUS */}

                  <div className="rounded-xl border border-white/10 bg-[#0b1321] p-5">
                    <p className="text-sm text-slate-400">
                      Anomaly Detection
                    </p>

                    <h3
                      className={`mt-3 text-lg font-semibold ${
                        result.anomaly_detected
                          ? "text-orange-400"
                          : "text-green-400"
                      }`}
                    >
                      {result.anomaly_status}
                    </h3>

                    <p className="mt-2 text-xs text-slate-500">
                      Powered by Isolation Forest
                    </p>
                  </div>

                </div>
              )}

            </div>
          </section>

          {/* TRANSACTION HISTORY */}

          <section
            id="history"
            className="mb-10 rounded-2xl border border-white/10 bg-[#111b2c] p-6"
          >

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">
                  Transaction History
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  Previously analyzed transactions saved in this browser.
                </p>
              </div>

              <button
                onClick={clearHistory}
                disabled={history.length === 0}
                className="rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-40"
              >
                Clear History
              </button>
            </div>

            {/* HISTORY SUMMARY */}

            <div className="mt-6 grid gap-4 sm:grid-cols-3">

              <div className="rounded-xl bg-[#0b1321] p-4">
                <p className="text-sm text-slate-400">
                  Total Analyzed
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {history.length}
                </p>
              </div>

              <div className="rounded-xl bg-[#0b1321] p-4">
                <p className="text-sm text-slate-400">
                  Fraud Predictions
                </p>

                <p className="mt-2 text-2xl font-bold text-red-400">
                  {fraudCount}
                </p>
              </div>

              <div className="rounded-xl bg-[#0b1321] p-4">
                <p className="text-sm text-slate-400">
                  Legitimate Predictions
                </p>

                <p className="mt-2 text-2xl font-bold text-green-400">
                  {normalCount}
                </p>
              </div>

            </div>

            {/* HISTORY TABLE */}

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">

                <thead className="border-b border-white/10 text-slate-400">
                  <tr>
                    <th className="px-4 py-4 font-medium">
                      Amount
                    </th>

                    <th className="px-4 py-4 font-medium">
                      Fraud Probability
                    </th>

                    <th className="px-4 py-4 font-medium">
                      Fraud Status
                    </th>

                    <th className="px-4 py-4 font-medium">
                      Anomaly Status
                    </th>

                    <th className="px-4 py-4 font-medium">
                      Analyzed At
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-white/5"
                    >
                      <td className="px-4 py-4">
                        ₹{item.amount.toFixed(2)}
                      </td>

                      <td className="px-4 py-4">
                        {(item.fraud_probability * 100).toFixed(2)}%
                      </td>

                      <td
                        className={`px-4 py-4 font-medium ${
                          item.fraud_prediction === 1
                            ? "text-red-400"
                            : "text-green-400"
                        }`}
                      >
                        {item.fraud_status}
                      </td>

                      <td className="px-4 py-4 text-slate-300">
                        {item.anomaly_status}
                      </td>

                      <td className="px-4 py-4 text-slate-400">
                        {item.analyzedAt}
                      </td>
                    </tr>
                  ))}

                  {history.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-12 text-center text-slate-500"
                      >
                        No transactions analyzed yet. Run your first prediction above.
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>

          </section>

          {/* MODEL ANALYTICS */}

          <section
            id="analytics"
            className="mb-10 rounded-2xl border border-white/10 bg-[#111b2c] p-6"
          >

            <h2 className="text-xl font-bold">
              Model Performance
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Final Random Forest evaluation on the test dataset.
            </p>

            <div className="mt-8 space-y-6">
              {[
                { name: "Precision", value: 72 },
                { name: "Recall", value: 81 },
                { name: "F1 Score", value: 76 },
                { name: "Accuracy", value: 99.91 },
              ].map((metric) => (
                <div key={metric.name}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-300">
                      {metric.name}
                    </span>

                    <span className="font-semibold">
                      {metric.value}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{
                        width: `${metric.value}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

          </section>

          {/* MACHINE LEARNING MODELS */}

          <section
            id="models"
            className="rounded-2xl border border-white/10 bg-[#111b2c] p-6"
          >

            <h2 className="text-xl font-bold">
              Machine Learning Models
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Models developed for fraud and anomaly detection.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">

              {[
                {
                  name: "Logistic Regression",
                  type: "Supervised Learning",
                  tag: "Classification",
                },
                {
                  name: "Random Forest",
                  type: "Supervised Learning",
                  tag: "Main Prediction Model",
                },
                {
                  name: "Isolation Forest",
                  type: "Unsupervised Learning",
                  tag: "Anomaly Detection",
                },
              ].map((model) => (
                <div
                  key={model.name}
                  className="rounded-xl border border-white/10 bg-[#0b1321] p-5"
                >
                  <p className="font-semibold">
                    {model.name}
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    {model.type}
                  </p>

                  <span className="mt-4 inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                    {model.tag}
                  </span>
                </div>
              ))}

            </div>
          </section>

          {/* FOOTER */}

          <footer className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-slate-500">
            Fraud Detection & Anomaly Detection · Built with Next.js, FastAPI and Machine Learning
          </footer>

        </section>
      </div>
    </main>
  );
}