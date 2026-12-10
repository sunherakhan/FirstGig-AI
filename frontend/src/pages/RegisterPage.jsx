import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Briefcase, GraduationCap, UserPlus } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import TagInput from '../components/TagInput';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const SKILL_SUGGESTIONS = [
  'Python',
  'JavaScript',
  'React',
  'SQL',
  'HTML',
  'CSS',
  'Machine Learning',
  'Git',
  'Figma',
  'Java',
  'Tailwind CSS',
  'Pandas',
];

const INTEREST_SUGGESTIONS = [
  'Web Development',
  'Artificial Intelligence',
  'Data Science',
  'UI/UX Design',
  'Content & Marketing',
  'Software Testing',
  'Backend APIs',
];

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'employer' ? 'employer' : 'student';

  const [role, setRole] = useState(initialRole);
  const [submitting, setSubmitting] = useState(false);

  // Student state
  const [studentForm, setStudentForm] = useState({
    full_name: '',
    email: '',
    password: '',
    college: '',
    education: '',
    skills: [],
    interests: [],
    availability: 'Part-time (10-15 hrs/wk)',
    experience_level: 'Beginner',
  });

  // Employer state
  const [employerForm, setEmployerForm] = useState({
    full_name: '',
    email: '',
    password: '',
    company_name: '',
    company_description: '',
    industry: 'Technology',
    location: 'Remote',
    website: '',
  });

  const { registerStudent, registerEmployer, isAuthenticated, role: currentRole, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'employer' || paramRole === 'student') {
      setRole(paramRole);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (role === 'student') {
        const res = await registerStudent(studentForm);
        toast.success(`Welcome to FirstGig AI, ${res.user.full_name}!`);
        navigate('/student/dashboard');
      } else {
        const res = await registerEmployer(employerForm);
        toast.success(`Employer account created for ${res.user.company_name}!`);
        navigate('/employer/dashboard');
      }
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-4 py-10 sm:py-14">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-soft p-6 sm:p-10">
          <div className="text-center max-w-lg mx-auto mb-7">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              Create Your FirstGig AI Account
            </h1>
            <p className="text-sm text-slate-500 mt-1.5">
              Choose your role to unlock AI opportunity matching or publish beginner-friendly gigs.
            </p>
          </div>

          {isAuthenticated && (
            <div className="mb-6 p-4 rounded-2xl bg-electric-500/10 border border-electric-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-navy-900">
                Currently signed in as <strong>{user?.full_name}</strong> ({currentRole}).
              </span>
              <Link
                to={currentRole === 'employer' ? '/employer/dashboard' : '/student/dashboard'}
                className="px-3.5 py-1.5 rounded-xl bg-navy-900 text-white font-bold hover:bg-navy-800"
              >
                Go to Dashboard
              </Link>
            </div>
          )}

          {/* Role Switcher */}
          <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-slate-100 mb-7">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                role === 'student'
                  ? 'bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              I am a Student / Beginner
            </button>
            <button
              type="button"
              onClick={() => setRole('employer')}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                role === 'employer'
                  ? 'bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              I am an Employer / Provider
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {role === 'student' ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.full_name}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, full_name: e.target.value })
                      }
                      placeholder="e.g., Ananya Verma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={studentForm.email}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, email: e.target.value })
                      }
                      placeholder="ananya@university.edu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Password (min 6 chars) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={studentForm.password}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, password: e.target.value })
                      }
                      placeholder="Create a secure password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      College / University *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.college}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, college: e.target.value })
                      }
                      placeholder="e.g., State Institute of Technology"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Education / Degree *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.education}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, education: e.target.value })
                      }
                      placeholder="e.g., B.Tech CS (2nd Year)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Availability
                    </label>
                    <select
                      value={studentForm.availability}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, availability: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    >
                      <option>Part-time (10-15 hrs/wk)</option>
                      <option>Flexible (5-10 hrs/wk)</option>
                      <option>Weekends Only</option>
                      <option>Full-time (Summer / Break)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Experience Level
                    </label>
                    <select
                      value={studentForm.experience_level}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, experience_level: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    >
                      <option>No Experience Required</option>
                      <option>Beginner</option>
                      <option>Fresher</option>
                      <option>Intermediate</option>
                    </select>
                  </div>
                </div>

                <TagInput
                  label="Your Skills"
                  values={studentForm.skills}
                  onChange={(skills) => setStudentForm({ ...studentForm, skills })}
                  placeholder="Type a skill (e.g., Python) and press Enter"
                  suggestions={SKILL_SUGGESTIONS}
                />

                <TagInput
                  label="Career Interests"
                  values={studentForm.interests}
                  onChange={(interests) => setStudentForm({ ...studentForm, interests })}
                  placeholder="Type an interest (e.g., Data Science) and press Enter"
                  suggestions={INTEREST_SUGGESTIONS}
                />
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={employerForm.full_name}
                      onChange={(e) =>
                        setEmployerForm({ ...employerForm, full_name: e.target.value })
                      }
                      placeholder="e.g., Rohan Mehta"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={employerForm.email}
                      onChange={(e) =>
                        setEmployerForm({ ...employerForm, email: e.target.value })
                      }
                      placeholder="rohan@startup.io"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Password (min 6 chars) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={employerForm.password}
                      onChange={(e) =>
                        setEmployerForm({ ...employerForm, password: e.target.value })
                      }
                      placeholder="Create a secure password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Company / Organization Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={employerForm.company_name}
                      onChange={(e) =>
                        setEmployerForm({ ...employerForm, company_name: e.target.value })
                      }
                      placeholder="e.g., SparkEdge Labs"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Industry
                    </label>
                    <input
                      type="text"
                      value={employerForm.industry}
                      onChange={(e) =>
                        setEmployerForm({ ...employerForm, industry: e.target.value })
                      }
                      placeholder="Software / Design / Education"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Location
                    </label>
                    <input
                      type="text"
                      value={employerForm.location}
                      onChange={(e) =>
                        setEmployerForm({ ...employerForm, location: e.target.value })
                      }
                      placeholder="Remote / City"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                      Website (Optional)
                    </label>
                    <input
                      type="url"
                      value={employerForm.website}
                      onChange={(e) =>
                        setEmployerForm({ ...employerForm, website: e.target.value })
                      }
                      placeholder="https://company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                    Company Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    value={employerForm.company_description}
                    onChange={(e) =>
                      setEmployerForm({
                        ...employerForm,
                        company_description: e.target.value,
                      })
                    }
                    placeholder="Briefly describe your company, mission, and the type of beginner projects you offer..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white font-bold text-sm shadow-glow hover:opacity-95 transition-opacity disabled:opacity-60"
            >
              <UserPlus className="w-4 h-4" />
              {submitting
                ? 'Creating Account...'
                : role === 'student'
                ? 'Create Student Account'
                : 'Create Employer Account'}
            </button>
          </form>

          <p className="text-sm text-slate-600 text-center mt-6">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-electric-600 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
