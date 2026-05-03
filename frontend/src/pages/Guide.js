/**
 * pages/Guide.js
 * ──────────────
 * 5-step interactive voting guide.
 *
 * Data flow:
 *   Mount → fetchProgress() → highlights already-completed steps
 *   Check item → updateProgress(stepId) → backend persists + returns new score
 *   Complete all 5 → show success / badge screen
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/UI/Navbar';
import StepCard from '../components/Guide/StepCard';
import ProgressBar from '../components/UI/ProgressBar';
import Button from '../components/UI/Button';
import { fetchProgress, updateProgress } from '../services/electionService';

const STEPS = [
  {
    icon: '📋', title: 'Check Your Voter ID',
    description: 'Ensure your name is on the electoral roll. Verify at voters.eci.gov.in using your Voter ID number (EPIC). If not found, visit your nearest Electoral Registration Office.',
    checks: ['Name is on the electoral roll', 'Photo Voter ID (EPIC) ready', 'Know your serial number on the roll'],
  },
  {
    icon: '📍', title: 'Find Your Polling Booth',
    description: 'Your assigned booth is printed on your Voter Slip. You can also look it up at voters.eci.gov.in, or call the ECI helpline at 1950 (free, regional languages available).',
    checks: ['Booth address confirmed', 'Travel route planned', 'Booth opens at 7:00 AM'],
  },
  {
    icon: '🪪', title: 'Prepare Your Documents',
    description: 'Carry your Voter ID or any of the 12 accepted photo IDs. The original Voter Slip is optional but helpful at the booth.',
    checks: ['Voter ID / Aadhaar / Passport ready', 'Voter Slip (if received)', 'Know the accepted alternatives'],
  },
  {
    icon: '🗳️', title: 'Cast Your Vote',
    description: 'Join the queue, show your ID, get your finger inked, and press the EVM button next to your chosen candidate. The VVPAT slip confirms your vote — your choice is secret.',
    checks: ['Show photo ID to presiding officer', 'Collect ink mark on index finger', 'Press the EVM button firmly', 'Verify VVPAT slip (7 seconds)'],
  },
  {
    icon: '✅', title: 'After Voting',
    description: 'Your civic duty is done! Track live results at results.eci.gov.in on counting day. Share this guide with friends and family to encourage participation.',
    checks: ['Vote confirmed and cast', 'Track results on May 15', 'Encourage others to vote'],
  },
];

export default function Guide() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep]   = useState(0);
  const [checkedMap, setCheckedMap]     = useState({});  // { stepIndex: bool[] }
  const [completedSteps, setCompleted]  = useState([]);
  const [score, setScore]               = useState(0);
  const [saving, setSaving]             = useState(false);
  const [finished, setFinished]         = useState(false);

  // Load existing progress on mount
  useEffect(() => {
    fetchProgress()
      .then(p => {
        setCompleted(p.completed_steps);
        setScore(p.voter_score);
      })
      .catch(() => {});
  }, []);

  const handleCheck = async (itemIdx, value) => {
    setCheckedMap(prev => {
      const current = prev[currentStep] || STEPS[currentStep].checks.map(() => false);
      const updated = [...current];
      updated[itemIdx] = value;
      return { ...prev, [currentStep]: updated };
    });
  };

  const handleNext = async () => {
    setSaving(true);
    try {
      const stepId = currentStep + 1;   // 1-indexed to match backend
      const res = await updateProgress(stepId, true);
      setCompleted(res.completed_steps);
      setScore(res.voter_score);
    } catch {}
    setSaving(false);

    if (currentStep < STEPS.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      setFinished(true);
    }
  };

  const stepChecks = checkedMap[currentStep] || STEPS[currentStep].checks.map(() => false);
  const progressPct = ((currentStep + 1) / STEPS.length) * 100;

  // ── Completion screen ─────────────────────────────────────────────────────
  if (finished) {
    return (
      <div>
        <Navbar title="Voting Guide" showBack />
        <div style={{
          paddingTop: 'var(--navbar-height)',
          textAlign: 'center', padding: '60px 28px',
        }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🎉</div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 24, marginBottom: 10 }}>
            You're Voter Ready!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
            You've completed all 5 steps and are fully prepared to vote on May 12th.
            Your vote is your voice — make it count!
          </p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'var(--amber-50)', border: '1px solid var(--amber-100)',
            borderRadius: 12, padding: '12px 20px', marginBottom: 28,
          }}>
            <span style={{ fontSize: 20 }}>🏆</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--amber-400)' }}>
              Badge Earned: "Voter Ready"
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 320, margin: '0 auto' }}>
            <Button fullWidth onClick={() => navigate('/')}>Back to Home</Button>
            <Button fullWidth variant="secondary" onClick={() => navigate('/chat')}>Ask a Question</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar title="Voting Guide" showBack />

      <div style={{ paddingTop: 'var(--navbar-height)' }}>
        {/* Progress header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
          <ProgressBar value={progressPct} height={5} />
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
            Step {currentStep + 1} of {STEPS.length}
          </p>
        </div>

        {/* Voter score chip */}
        {score > 0 && (
          <div style={{
            padding: '8px 20px', background: 'var(--blue-50)',
            borderBottom: '1px solid var(--blue-100)',
          }}>
            <p style={{ fontSize: 12, color: 'var(--blue-800)' }}>
              🎯 Voter Ready Score: <strong>{score}%</strong>
              {completedSteps.length > 0 && ` · ${completedSteps.length} steps completed`}
            </p>
          </div>
        )}

        {/* Step content */}
        <div style={{ padding: '28px 20px' }}>
          <StepCard
            step={STEPS[currentStep]}
            checkedItems={stepChecks}
            onCheck={handleCheck}
          />
        </div>

        {/* Navigation buttons */}
        <div style={{ padding: '0 20px 32px', display: 'flex', gap: 10 }}>
          {currentStep > 0 && (
            <Button variant="secondary" onClick={() => setCurrentStep(s => s - 1)}>
              ← Back
            </Button>
          )}
          <Button
            fullWidth
            loading={saving}
            onClick={handleNext}
          >
            {currentStep === STEPS.length - 1 ? 'Complete Guide 🎉' : 'Next Step →'}
          </Button>
        </div>
      </div>
    </div>
  );
}
