import { useEffect, useState } from "react";
import { BrowserProvider } from "ethers";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const initialForm = {
  walletAddress: "",
  skill: "Solidity",
  challengeId: "challenge-001",
  submissionUrl: "",
  score: 85
};

function StatCard({ label, value }) {
  return (
    <div className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-card backdrop-blur">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-ink">{value}</p>
    </div>
  );
}

export default function App() {
  const [account, setAccount] = useState("");
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    if (account) {
      setForm((current) => ({ ...current, walletAddress: account }));
    }
  }, [account]);

  useEffect(() => {
    fetch(`${API_URL}/challenges`)
      .then((response) => response.json())
      .then((data) => setSubmissions(data.submissions || []))
      .catch(() => setSubmissions([]));
  }, []);

  async function connectWallet() {
    if (!window.ethereum) {
      setMessage("Install MetaMask or another EVM wallet to continue.");
      return;
    }

    const provider = new BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    setAccount(accounts[0] || "");
  }

  async function submitChallenge(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/challenges/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Submission failed.");
      }

      setMessage(data.message);
      setSubmissions((current) => [data.submission, ...current]);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-6 py-10 text-ink">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-card backdrop-blur">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-accent">
                Decentralized Proof-of-Skill
              </p>
              <h1 className="mt-4 font-display text-5xl leading-tight">
                Turn completed challenges into verifiable on-chain credentials.
              </h1>
              <p className="mt-5 max-w-2xl text-lg text-slate-600">
                Developers earn Skill NFTs, challenge submissions are validated, and companies
                can inspect reputation without depending on paper certificates.
              </p>
            </div>
            <button
              type="button"
              onClick={connectWallet}
              className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Connect Wallet"}
            </button>
          </div>
        </header>

        <section className="mt-8 grid gap-5 md:grid-cols-3">
          <StatCard label="Skill NFTs" value="ERC-721 badges" />
          <StatCard label="Verification" value="Challenge proofs" />
          <StatCard label="Network" value="Polygon / Ethereum" />
        </section>

        <section className="mt-8 grid gap-8 lg:grid-cols-[1.1fr,0.9fr]">
          <form
            onSubmit={submitChallenge}
            className="rounded-[2rem] border border-white/70 bg-white/85 p-8 shadow-card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Submit proof</p>
                <h2 className="mt-2 text-2xl font-semibold">Challenge verification</h2>
              </div>
              <span className="rounded-full bg-accent/10 px-4 py-2 text-sm font-medium text-accent">
                Backend + smart contract flow
              </span>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Wallet address</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3"
                  value={form.walletAddress}
                  onChange={(event) => setForm({ ...form, walletAddress: event.target.value })}
                  placeholder="0x..."
                  required
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Skill</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3"
                  value={form.skill}
                  onChange={(event) => setForm({ ...form, skill: event.target.value })}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Challenge ID</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3"
                  value={form.challengeId}
                  onChange={(event) => setForm({ ...form, challengeId: event.target.value })}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Score</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3"
                  type="number"
                  min="0"
                  max="100"
                  value={form.score}
                  onChange={(event) =>
                    setForm({ ...form, score: Number.parseInt(event.target.value, 10) || 0 })
                  }
                  required
                />
              </label>
              <label className="block md:col-span-2">
                <span className="mb-2 block text-sm font-medium">Submission URL</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3"
                  value={form.submissionUrl}
                  onChange={(event) => setForm({ ...form, submissionUrl: event.target.value })}
                  placeholder="https://github.com/user/repo"
                  required
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-8 rounded-full bg-sunrise px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify and issue skill proof"}
            </button>

            {message ? <p className="mt-4 text-sm text-slate-600">{message}</p> : null}
          </form>

          <aside className="rounded-[2rem] border border-white/70 bg-[#0f172a] p-8 text-white shadow-card">
            <p className="text-sm uppercase tracking-[0.2em] text-teal-200">Verification pipeline</p>
            <div className="mt-6 space-y-5">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-teal-200">1. Off-chain review</p>
                <p className="mt-2 text-lg">Backend validates challenge output and stores evidence in MongoDB.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-teal-200">2. On-chain proof</p>
                <p className="mt-2 text-lg">Verification status updates a contract and unlocks NFT minting.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-teal-200">3. Portable reputation</p>
                <p className="mt-2 text-lg">Companies inspect skill badges and reputation scores instantly.</p>
              </div>
            </div>
          </aside>
        </section>

        <section className="mt-8 rounded-[2rem] border border-white/70 bg-white/80 p-8 shadow-card">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Recent proofs</p>
              <h2 className="mt-2 text-2xl font-semibold">Latest challenge submissions</h2>
            </div>
            <p className="text-sm text-slate-500">Verified submissions can trigger Skill NFT issuance.</p>
          </div>

          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Skill</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Wallet</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Score</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {submissions.length > 0 ? (
                  submissions.map((submission) => (
                    <tr key={submission._id || `${submission.walletAddress}-${submission.challengeId}`}>
                      <td className="px-4 py-3">{submission.skill}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {submission.walletAddress?.slice(0, 6)}...{submission.walletAddress?.slice(-4)}
                      </td>
                      <td className="px-4 py-3">{submission.score}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-accent/10 px-3 py-1 text-sm text-accent">
                          {submission.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-4 py-6 text-sm text-slate-500" colSpan="4">
                      No submissions yet. Connect a wallet and create the first proof.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
