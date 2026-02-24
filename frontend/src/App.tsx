import React, { useState } from 'react';
import axios from 'axios';
import './index.css';
import { Calculator, TrendingUp, Calendar, ArrowRight } from 'lucide-react';

interface BondInput {
  faceValue: number;
  couponRate: number;
  marketPrice: number;
  yearsToMaturity: number;
  frequency: 'annual' | 'semi-annual';
}

interface CashFlow {
  period: number;
  paymentDate: string;
  couponPayment: number;
  cumulativeInterest: number;
  remainingPrincipal: number;
}

interface BondResult {
  currentYield: number;
  yieldToMaturity: number;
  totalInterestEarned: number;
  premiumOrDiscount: 'Premium' | 'Discount' | 'Par';
  cashFlows: CashFlow[];
}

function App() {
  const [formData, setFormData] = useState<BondInput>({
    faceValue: 1000,
    couponRate: 5,
    marketPrice: 950,
    yearsToMaturity: 5,
    frequency: 'annual'
  });

  const [result, setResult] = useState<BondResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'frequency' ? value : parseFloat(value) || 0
    }));
  };

  const calculateYield = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await axios.post<BondResult>(`${apiUrl}/bond/calculate`, formData);
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to calculate bond yield. Ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const formatPercent = (val: number) => {
    return val.toFixed(2) + '%';
  };

  return (
    <div className="app-container">
      <header>
        <h1>Bond Yield Calculator</h1>
        <p>Advanced financial modeling for fixed-income securities</p>
      </header>

      <div className="main-grid">
        {/* Left Column: Form */}
        <div className="card">
          <form onSubmit={calculateYield}>
            <div className="form-group">
              <label htmlFor="faceValue">Face Value ($)</label>
              <input
                type="number"
                id="faceValue"
                name="faceValue"
                className="form-control"
                value={formData.faceValue}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="couponRate">Annual Coupon Rate (%)</label>
              <input
                type="number"
                id="couponRate"
                name="couponRate"
                className="form-control"
                value={formData.couponRate}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="marketPrice">Market Price ($)</label>
              <input
                type="number"
                id="marketPrice"
                name="marketPrice"
                className="form-control"
                value={formData.marketPrice}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="yearsToMaturity">Years to Maturity</label>
              <input
                type="number"
                id="yearsToMaturity"
                name="yearsToMaturity"
                className="form-control"
                value={formData.yearsToMaturity}
                onChange={handleChange}
                min="0.1"
                step="0.1"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="frequency">Coupon Frequency</label>
              <select
                id="frequency"
                name="frequency"
                className="form-control"
                value={formData.frequency}
                onChange={handleChange}
              >
                <option value="annual">Annual</option>
                <option value="semi-annual">Semi-Annual</option>
              </select>
            </div>

            <button type="submit" className="btn" disabled={loading}>
              {loading ? (
                <div className="spinner"></div>
              ) : (
                <>
                  <Calculator size={20} />
                  Calculate Results
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Results */}
        <div className="results-container">
          {error && <div className="error-message">{error}</div>}

          {result ? (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TrendingUp size={24} color="var(--primary-color)" />
                  Analysis Results
                </h2>
                <span className={`badge ${result.premiumOrDiscount.toLowerCase()}`}>
                  {result.premiumOrDiscount} Bond
                </span>
              </div>

              <div className="results-grid">
                <div className="result-card">
                  <div className="result-label">Current Yield</div>
                  <div className="result-value">{formatPercent(result.currentYield)}</div>
                </div>
                <div className="result-card highlight">
                  <div className="result-label">Yield to Maturity (YTM)</div>
                  <div className="result-value">{formatPercent(result.yieldToMaturity)}</div>
                </div>
                <div className="result-card" style={{ gridColumn: 'span 2' }}>
                  <div className="result-label">Total Interest Earned</div>
                  <div className="result-value">{formatCurrency(result.totalInterestEarned)}</div>
                </div>
              </div>

              <h3 style={{ fontSize: '1.1rem', marginTop: '2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={20} color="var(--primary-color)" />
                Cash Flow Schedule
              </h3>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Period</th>
                      <th>Date</th>
                      <th>Payment</th>
                      <th>Cumul. Interest</th>
                      <th>Remaining Principal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.cashFlows.map((flow, idx) => (
                      <tr key={idx}>
                        <td>{flow.period}</td>
                        <td>{flow.paymentDate}</td>
                        <td style={{ color: flow.couponPayment > result.totalInterestEarned / result.cashFlows.length ? 'var(--success-color)' : 'inherit' }}>
                          {formatCurrency(flow.couponPayment)}
                        </td>
                        <td>{formatCurrency(flow.cumulativeInterest)}</td>
                        <td>{formatCurrency(flow.remainingPrincipal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', color: 'var(--text-secondary)' }}>
              <ArrowRight size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
              <p>Enter parameters and calculate to view analysis</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
