import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../components/Toast";
import { Flame, Mail, Lock, User, Factory, HelpCircle } from "lucide-react";

export const Login = () => {
  const { login, register } = useAuth();
  const { showToast } = useToast();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [factoryName, setFactoryName] = useState("");
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!email || !password) {
      showToast("Please fill in all fields", "warning");
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        if (!name || !factoryName) {
          showToast("Please enter your name and factory name", "warning");
          setLoading(false);
          return;
        }
        await register(email, password, name, factoryName);
        showToast("Registration successful! Welcome.", "success");
      } else {
        await login(email, password);
        showToast("Logged in successfully!", "success");
      }
    } catch (err) {
      showToast(err.message || "Authentication failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center py-8">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col gap-6">
        
        {/* App Logo */}
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-500/20 animate-float">
            <Flame className="w-8 h-8 fill-orange-200" />
          </div>
          <h1 className="text-2xl font-black text-slate-850 dark:text-white tracking-tight mt-1 leading-none">
            Kalavasal Manager
          </h1>
          <p className="text-xs text-slate-450 dark:text-slate-400 font-bold tracking-wide uppercase">
            Brick Kiln Worker Management
          </p>
        </div>

        {/* Info Card for Demo Mode */}
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex gap-3 text-amber-700 dark:text-amber-400 text-xs">
          <HelpCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Offline Demo Mode enabled:</span> Any email/password will work. Add your Firebase keys in <span className="underline font-semibold">Settings</span> to link your live database.
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {isRegister && (
            <>
              {/* Owner Name */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Your Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                  />
                </div>
              </div>

              {/* Factory Name */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Brick Factory Name
                </label>
                <div className="relative">
                  <Factory className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={factoryName}
                    onChange={(e) => setFactoryName(e.target.value)}
                    placeholder="e.g. RedShield Chambers"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email Address */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@brickfactory.com"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-650 hover:to-red-650 text-white rounded-xl font-bold shadow-md shadow-orange-500/20 active:scale-98 transition-all min-h-[48px] flex items-center justify-center"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isRegister ? (
              "Create Owner Account"
            ) : (
              "Log In"
            )}
          </button>

        </form>

        {/* Toggle Mode */}
        <div className="text-center">
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-sm font-semibold text-orange-500 dark:text-orange-450 hover:underline cursor-pointer"
          >
            {isRegister ? "Already have an account? Sign In" : "New factory owner? Create Account"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Login;
