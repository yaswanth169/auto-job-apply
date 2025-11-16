/**
 * Auto-Apply Agent Page - Premium & Professional
 * - Fixed consistent padding (p-6)
 * - Rich, premium design
 * - Uses theme.js colors only
 * - Mobile responsive
 */

'use client';

import { useEffect, useState } from 'react';
import { Bot, Zap, Play, Pause, Settings as SettingsIcon, Activity, TrendingUp, CheckCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { SectionLoader } from '@/components/ui/Loader';
import toast from 'react-hot-toast';
import botData from '@/data/bot-data.json';
import { theme } from '@/utils/theme';

export default function BotPage() {
  const [user, setUser] = useState(null);
  const [bot, setBot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('overview'); // overview | configure | activated
  const [config, setConfig] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      
      // Load bot data from mock
      if (userData.role === 'recruiter') {
        setBot(botData.recruiterBot[userData.id]);
      } else {
        let applicantBot = { ...botData.applicantBot[userData.id], enabled: false };

        // Load any saved applicant bot configuration (mock only)
        const storedConfig = localStorage.getItem(`botConfig_${userData.id}`);
        const storedEnabled = localStorage.getItem(`botEnabled_${userData.id}`);
        if (storedConfig) {
          const parsed = JSON.parse(storedConfig);
          setConfig(parsed);

          if (storedEnabled === 'true') {
            // Bot was running previously - keep it active on reload
            applicantBot = { ...applicantBot, enabled: true };
            setMode('activated');
          } else {
            // Config exists but bot is paused
            setMode('overview');
          }
        } else {
          // First visit with no config: immediately open configuration modal
          setMode('configure');
        }

        setBot(applicantBot);
      }
    }
    setLoading(false);
  }, []);

  const toggleBot = (forceEnabled, options = {}) => {
    if (!bot) return;

    const newEnabled =
      typeof forceEnabled === 'boolean' ? forceEnabled : !bot.enabled;

    setBot({ ...bot, enabled: newEnabled });

    // Generic toast for recruiter flow; applicant view can pass { silent: true }
    if (!options.silent) {
      toast.success(newEnabled ? 'Bot activated' : 'Bot paused');
    }
  };

  if (loading) return <SectionLoader />;

  if (user?.role === 'recruiter') {
    return <RecruiterBotView bot={bot} toggleBot={toggleBot} />;
  }

  return (
    <ApplicantBotView 
      bot={bot} 
      toggleBot={toggleBot} 
      mode={mode}
      setMode={setMode}
      config={config}
      setConfig={setConfig}
      user={user}
    />
  );
}

// Applicant Agent View
function ApplicantBotView({ bot, toggleBot, mode, setMode, config, setConfig, user }) {
  const defaultForm = {
    dailyLimit: 10,
    minSalary: 0,
    jobTypes: ['Full-time', 'Contract'],
    keywords: ['React', 'Node.js', 'Full Stack'],
    workAuthUS: 'yes',
    needsSponsorship: 'no',
    // Equal employment info (optional)
    eeocEthnicity: 'prefer_not_to_say',
    eeocDisability: 'prefer_not_to_say',
    eeocVeteran: 'prefer_not_to_say',
    eeocLGBTQ: 'prefer_not_to_say',
    eeocGender: 'prefer_not_to_say',
  };

  const [form, setForm] = useState(defaultForm);

  const handleToggleJobType = (type) => {
    setForm((prev) => ({
      ...prev,
      jobTypes: prev.jobTypes.includes(type)
        ? prev.jobTypes.filter((t) => t !== type)
        : [...prev.jobTypes, type],
    }));
  };

  const handleKeywordChange = (value) => {
    const parts = value
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    setForm((prev) => ({ ...prev, keywords: parts }));
  };

  const handlePrimaryButtonClick = () => {
    if (bot?.enabled) {
      // Pause and clear configuration so next start asks questions again
      toggleBot(false, { silent: true });
      setConfig(null);
      if (user?.id) {
        localStorage.removeItem(`botConfig_${user.id}`);
        localStorage.setItem(`botEnabled_${user.id}`, 'false');
      }
      setMode('overview');
      toast.success('Bot paused. It will no longer apply to new jobs.');
    } else {
      // Pre-fill with last used config if available
      if (config) {
        setForm({ ...defaultForm, ...config });
      } else {
        setForm(defaultForm);
      }
      // Show configuration modal
      setMode('configure');
    }
  };

  const handleConfigureDone = (e) => {
    e.preventDefault();

    const finalConfig = {
      ...form,
      minSalary: Number(form.minSalary) || 0,
    };

    setConfig(finalConfig);

    // Persist mock config so page refresh keeps "activated" state
    if (user?.id) {
      localStorage.setItem(`botConfig_${user.id}`, JSON.stringify(finalConfig));
      localStorage.setItem(`botEnabled_${user.id}`, 'true');
    }

    // Activate bot without generic toggle toast
    toggleBot(true, { silent: true });

    setMode('activated');
    toast.success('Agent started successfully. You will receive an email when we find matching jobs and apply.');
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text">
            Auto-Apply Agent
          </h1>
          <p className="text-base text-gray-600 mt-2">Automate your job applications with AI</p>
        </div>
        <Button
          onClick={handlePrimaryButtonClick}
          variant={bot?.enabled ? 'danger' : 'primary'}
          size="lg"
          className="w-full sm:w-auto"
        >
          {bot?.enabled ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          <span>{bot?.enabled ? 'Pause Agent' : 'Start Agent'}</span>
        </Button>
      </div>

      {/* Activation banner */}
      {mode === 'activated' && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-start gap-3">
          <div className="mt-0.5">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-green-800">Auto-Apply Agent is now active</p>
            <p className="text-sm text-green-700 mt-1">
              We’ll continuously scan for matching roles and apply on your behalf. You’ll receive an email summary whenever we apply.
            </p>
          </div>
        </div>
      )}

      {/* Status Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 card-hover">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div 
              className="w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ background: theme.getAccentGradient(135) }}
            >
              <Bot className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">Agent Status</p>
              <p className="text-sm text-gray-600 mt-1">Last run: {new Date(bot?.lastRun).toLocaleString()}</p>
            </div>
          </div>
          <span 
            className={`px-4 py-2 rounded-xl text-sm font-semibold ${
              bot?.enabled 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            {bot?.enabled ? 'Active' : 'Paused'}
          </span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            label="Today" 
            value={bot?.applicationsToday || 0}
            icon={TrendingUp}
            color="blue"
          />
          <StatCard 
            label="This Week" 
            value={bot?.applicationsThisWeek || 0}
            icon={Activity}
            color="indigo"
          />
          <StatCard 
            label="Total Applied" 
            value={bot?.applicationsTotal || 0}
            icon={CheckCircle}
            color="purple"
          />
          <StatCard 
            label="Success Rate" 
            value={bot?.successRate || '0%'}
            icon={TrendingUp}
            color="green"
            isPercentage
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Agent Settings / Configuration */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 card-hover">
          <div className="flex items-center gap-3 mb-6">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${theme.accentPrimary}15` }}
            >
              <SettingsIcon className="w-5 h-5" style={{ color: theme.accentPrimary }} />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Agent Settings</h3>
          </div>

          {/* Read-only settings */}
          {(
            <>
              <div className="space-y-4">
                <SettingRow label="Daily Limit" value={`${(config?.dailyLimit ?? bot?.settings.dailyLimit) || 10} applications`} />
                <SettingRow 
                  label="Min Salary" 
                  value={
                    config?.minSalary
                      ? `$${config.minSalary.toLocaleString()}`
                      : bot?.settings?.salaryMin
                      ? `$${bot.settings.salaryMin.toLocaleString()}`
                      : '$0'
                  } 
                />

                <div className="pt-2">
                  <p className="text-sm font-medium text-gray-700 mb-3">Job Types</p>
                  <div className="flex flex-wrap gap-2">
                    {(config?.jobTypes || bot?.settings.jobTypes || []).map((type, i) => (
                      <span key={i} className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                        {type}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <p className="text-sm font-medium text-gray-700 mb-3">Keywords</p>
                  <div className="flex flex-wrap gap-2">
                    {(config?.keywords || bot?.settings.keywords || []).map((keyword, i) => (
                      <span 
                        key={i} 
                        className="px-3 py-1.5 rounded-lg text-sm font-medium text-white"
                        style={{ background: theme.getAccentGradient(135) }}
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setMode('configure')}
                >
                  <SettingsIcon className="w-4 h-4" />
                  <span>{config ? 'Update Settings' : 'Configure Settings'}</span>
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 card-hover">
          <div className="flex items-center gap-3 mb-6">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${theme.accentPrimary}15` }}
            >
              <Activity className="w-5 h-5" style={{ color: theme.accentPrimary }} />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
          </div>
          
          <div className="space-y-3">
            {bot?.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex-1 min-w-0">
                  <p className="text-base font-semibold text-gray-900">{activity.jobTitle}</p>
                  <p className="text-sm text-gray-600 mt-1">{activity.company}</p>
                </div>
                <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-medium shrink-0 ml-3">
                  {activity.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Configuration Modal */}
      {mode === 'configure' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full mx-4 p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Configure Auto-Apply Agent</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Answer a few questions so we can safely apply to the right roles for you.
                </p>
              </div>
              <button
                onClick={() => setMode('overview')}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleConfigureDone} className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Daily Limit</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={form.dailyLimit}
                    onChange={(e) => setForm((prev) => ({ ...prev, dailyLimit: e.target.value }))}
                    className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">Maximum applications per day.</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Minimum Salary (USD)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.minSalary}
                    onChange={(e) => setForm((prev) => ({ ...prev, minSalary: e.target.value }))}
                    className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">We’ll skip jobs below this salary.</p>
                </div>
              </div>

              {/* Job types */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Job Types</p>
                <div className="flex flex-wrap gap-2">
                  {['Full-time', 'Contract', 'Part-time', 'Internship', 'Remote'].map((type) => {
                    const active = form.jobTypes.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleToggleJobType(type)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          active
                            ? 'text-white border-transparent'
                            : 'text-gray-700 bg-white border-gray-300'
                        }`}
                        style={active ? { background: theme.getAccentGradient(135) } : {}}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Keywords */}
              <div>
                <label className="text-sm font-medium text-gray-700">Keywords</label>
                <input
                  type="text"
                  value={form.keywords.join(', ')}
                  onChange={(e) => handleKeywordChange(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="React, Node.js, Full Stack"
                />
                <p className="text-xs text-gray-500 mt-1">Comma-separated skills or titles to target.</p>
              </div>

              {/* Work authorization & visa */}
              <div className="space-y-3">
                {[
                  { key: 'workAuthUS', label: 'Are you authorized to work in the US?' },
                  { key: 'needsSponsorship', label: 'Will you now or in the future require sponsorship for employment visa status?' },
                ].map((q) => (
                  <div key={q.key}>
                    <p className="text-sm font-medium text-gray-700 mb-1">{q.label}</p>
                    <div className="flex flex-wrap gap-2">
                      {['yes', 'no', 'prefer_not_to_say'].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, [q.key]: val }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                            form[q.key] === val
                              ? 'text-white border-transparent'
                              : 'text-gray-700 bg-white border-gray-300'
                          }`}
                          style={form[q.key] === val ? { background: theme.getAccentGradient(135) } : {}}
                        >
                          {val === 'prefer_not_to_say' ? 'Prefer not to say' : val.charAt(0).toUpperCase() + val.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Equal employment information (optional) */}
              <div className="mt-6 space-y-4">
                <h3 className="text-sm font-semibold text-gray-800">
                  Equal employment information (optional)
                </h3>

                {/* Ethnicity */}
                <div className="space-y-1.5">
                  <p className="text-sm font-medium text-gray-700">What is your ethnicity?</p>
                  <select
                    className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={form.eeocEthnicity}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, eeocEthnicity: e.target.value }))
                    }
                  >
                    <option value="prefer_not_to_say">Prefer not to say</option>
                    <option value="asian">Asian / South Asian</option>
                    <option value="black">Black or African</option>
                    <option value="latino">Hispanic or Latino</option>
                    <option value="white">White</option>
                    <option value="mixed">Two or more races</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Disability, Veteran, LGBTQ+ */}
                {[
                  { key: 'eeocDisability', label: 'Do you have a disability?' },
                  { key: 'eeocVeteran', label: 'Are you a veteran?' },
                  { key: 'eeocLGBTQ', label: 'Do you identify as LGBTQ+?' },
                ].map((q) => (
                  <div key={q.key}>
                    <p className="text-sm font-medium text-gray-700 mb-1">{q.label}</p>
                    <div className="flex flex-wrap gap-2">
                      {['yes', 'no', 'prefer_not_to_say'].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, [q.key]: val }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                            form[q.key] === val
                              ? 'text-white border-transparent'
                              : 'text-gray-700 bg-white border-gray-300'
                          }`}
                          style={form[q.key] === val ? { background: theme.getAccentGradient(135) } : {}}
                        >
                          {val === 'prefer_not_to_say' ? 'Prefer not to say' : val.charAt(0).toUpperCase() + val.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Gender */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">What is your gender?</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: 'male', label: 'Male' },
                      { key: 'female', label: 'Female' },
                      { key: 'non_binary', label: 'Non-binary' },
                      { key: 'prefer_not_to_say', label: 'Prefer not to say' },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, eeocGender: opt.key }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          form.eeocGender === opt.key
                            ? 'text-white border-transparent'
                            : 'text-gray-700 bg-white border-gray-300'
                        }`}
                        style={
                          form.eeocGender === opt.key
                            ? { background: theme.getAccentGradient(135) }
                            : {}
                        }
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3 justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setMode('overview')}
                  className="px-5"
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" className="px-6">
                  Activate Agent
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Recruiter Bot View
function RecruiterBotView({ bot, toggleBot }) {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text">
            AI Recruitment Assistant
          </h1>
          <p className="text-base text-gray-600 mt-2">Automate candidate screening & engagement</p>
        </div>
        <Button
          onClick={toggleBot}
          variant={bot?.enabled ? 'danger' : 'primary'}
          size="lg"
          className="w-full sm:w-auto"
        >
          <Zap className="w-5 h-5" />
          <span>{bot?.enabled ? 'Pause AI' : 'Activate AI'}</span>
        </Button>
      </div>

      {/* Status Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 card-hover">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div 
              className="w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ background: theme.getAccentGradient(135) }}
            >
              <Zap className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">AI Status</p>
              <p className="text-sm text-gray-600 mt-1">Last run: {new Date(bot?.lastRun).toLocaleString()}</p>
            </div>
          </div>
          <span 
            className={`px-4 py-2 rounded-xl text-sm font-semibold ${
              bot?.enabled 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            {bot?.enabled ? 'Active' : 'Paused'}
          </span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard 
            label="Candidates Screened" 
            value={bot?.candidatesScreened || 0}
            icon={Activity}
            color="blue"
          />
          <StatCard 
            label="Shortlisted" 
            value={bot?.candidatesShortlisted || 0}
            icon={CheckCircle}
            color="green"
          />
          <StatCard 
            label="Messages Sent" 
            value={bot?.messagesSent || 0}
            icon={TrendingUp}
            color="indigo"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Settings */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 card-hover">
          <div className="flex items-center gap-3 mb-6">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${theme.accentPrimary}15` }}
            >
              <SettingsIcon className="w-5 h-5" style={{ color: theme.accentPrimary }} />
            </div>
            <h3 className="text-xl font-bold text-gray-900">AI Settings</h3>
          </div>
          
          <div className="space-y-4">
            <ToggleRow 
              label="Auto Screen" 
              enabled={bot?.settings.autoScreen}
            />
            <ToggleRow 
              label="Auto Message" 
              enabled={bot?.settings.autoMessage}
            />
            <SettingRow 
              label="Min Experience" 
              value={`${bot?.settings.screeningCriteria.minExperience} years`}
            />
            <SettingRow 
              label="Required Skills" 
              value={bot?.settings.screeningCriteria.requiredSkills.join(', ')}
            />
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <Button variant="outline" className="w-full" onClick={() => toast('Settings coming soon!')}>
              <SettingsIcon className="w-4 h-4" />
              <span>Configure AI Settings</span>
            </Button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 card-hover">
          <div className="flex items-center gap-3 mb-6">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${theme.accentPrimary}15` }}
            >
              <Activity className="w-5 h-5" style={{ color: theme.accentPrimary }} />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
          </div>
          
          <div className="space-y-3">
            {bot?.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex-1 min-w-0">
                  <p className="text-base font-semibold text-gray-900">{activity.applicantName}</p>
                  <p className="text-sm text-gray-600 mt-1">{activity.action}</p>
                </div>
                <p className="text-xs text-gray-500 shrink-0 ml-4">
                  {new Date(activity.timestamp).toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ label, value, icon: Icon, color, isPercentage }) {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    indigo: 'from-indigo-500 to-indigo-600',
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600',
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <div 
          className={`w-8 h-8 rounded-lg flex items-center justify-center bg-linear-to-br ${colors[color]}`}
        >
          <Icon className="w-4 h-4 text-white" />
        </div>
      </div>
      <p className={`text-3xl font-bold ${isPercentage && value !== '0%' ? 'text-green-600' : 'text-gray-900'}`}>
        {value}
      </p>
    </div>
  );
}

// Setting Row Component
function SettingRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <span className="text-sm font-semibold text-gray-900">{value}</span>
    </div>
  );
}

// Toggle Row Component
function ToggleRow({ label, enabled }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <span 
        className={`px-3 py-1 rounded-lg text-xs font-semibold ${
          enabled 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : 'bg-gray-50 text-gray-700 border border-gray-200'
        }`}
      >
        {enabled ? 'ON' : 'OFF'}
      </span>
    </div>
  );
}
