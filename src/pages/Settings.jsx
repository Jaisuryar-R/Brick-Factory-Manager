import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../components/Toast";
import { 
  Lock, 
  Factory, 
  Database, 
  User, 
  Save, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  ShieldAlert 
} from "lucide-react";

export const Settings = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  // Profile fields
  const [ownerName, setOwnerName] = useState(user?.name || "");
  const [factoryName, setFactoryName] = useState(user?.factoryName || "");
  const [savingProfile, setSavingProfile] = useState(false);

  // PIN lock fields
  const [pinEnabled, setPinEnabled] = useState(!!localStorage.getItem("app_pin"));
  const [inputPin, setInputPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [settingPin, setSettingPin] = useState(false);

  // Firebase configurations
  const [fbApiKey, setFbApiKey] = useState(() => localStorage.getItem("FB_API_KEY") || "");
  const [fbAuthDomain, setFbAuthDomain] = useState(() => localStorage.getItem("FB_AUTH_DOMAIN") || "");
  const [fbProjectId, setFbProjectId] = useState(() => localStorage.getItem("FB_PROJECT_ID") || "");
  const [fbStorageBucket, setFbStorageBucket] = useState(() => localStorage.getItem("FB_STORAGE_BUCKET") || "");
  const [fbMessagingSenderId, setFbMessagingSenderId] = useState(() => localStorage.getItem("FB_MESSAGING_SENDER_ID") || "");
  const [fbAppId, setFbAppId] = useState(() => localStorage.getItem("FB_APP_ID") || "");
  const [showConfig, setShowConfig] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!ownerName.trim() || !factoryName.trim()) {
      showToast("Please enter name and factory name", "warning");
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile(ownerName, factoryName);
      showToast("Profile details updated successfully", "success");
    } catch (_err) {
      showToast("Failed to update profile", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTogglePin = () => {
    const activePin = localStorage.getItem("app_pin");
    if (activePin) {
      // Disable PIN lock
      if (window.confirm("Do you want to disable the app opening PIN lock?")) {
        localStorage.removeItem("app_pin");
        setPinEnabled(false);
        setInputPin("");
        setConfirmPin("");
        showToast("PIN lock disabled", "success");
      }
    } else {
      setSettingPin(true);
    }
  };

  const handleSavePin = (e) => {
    e.preventDefault();
    if (inputPin.length !== 4 || isNaN(Number(inputPin))) {
      showToast("PIN must be exactly 4 digits", "warning");
      return;
    }
    if (inputPin !== confirmPin) {
      showToast("PINs do not match", "warning");
      return;
    }
    localStorage.setItem("app_pin", inputPin);
    setPinEnabled(true);
    setSettingPin(false);
    showToast("4-Digit PIN Lock activated successfully!", "success");
  };

  const handleSaveFirebaseConfig = (e) => {
    e.preventDefault();
    if (!fbApiKey || !fbProjectId) {
      showToast("API Key and Project ID are required to connect", "warning");
      return;
    }

    localStorage.setItem("FB_API_KEY", fbApiKey.trim());
    localStorage.setItem("FB_AUTH_DOMAIN", fbAuthDomain.trim());
    localStorage.setItem("FB_PROJECT_ID", fbProjectId.trim());
    localStorage.setItem("FB_STORAGE_BUCKET", fbStorageBucket.trim());
    localStorage.setItem("FB_MESSAGING_SENDER_ID", fbMessagingSenderId.trim());
    localStorage.setItem("FB_APP_ID", fbAppId.trim());

    showToast("Firebase configurations saved!", "success");
    
    setTimeout(() => {
      if (window.confirm("Settings saved. The page must reload to connect to your live Firebase database. Reload now?")) {
        window.location.reload();
      }
    }, 1000);
  };

  const handleClearFirebaseConfig = () => {
    if (window.confirm("Are you sure you want to disconnect your live database and go back to Offline Demo Mode?\n\nThis will not delete your data on Firebase, but the app will show local demo data instead.")) {
      localStorage.removeItem("FB_API_KEY");
      localStorage.removeItem("FB_AUTH_DOMAIN");
      localStorage.removeItem("FB_PROJECT_ID");
      localStorage.removeItem("FB_STORAGE_BUCKET");
      localStorage.removeItem("FB_MESSAGING_SENDER_ID");
      localStorage.removeItem("FB_APP_ID");
      
      showToast("Firebase configurations cleared", "success");
      setTimeout(() => window.location.reload(), 800);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex flex-col">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          App Settings
        </h2>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
          Customize factory profile, security parameters, and database syncing
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
            <Factory className="w-5 h-5 text-orange-500" />
            Factory Details
          </h3>
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
            
            {/* Owner Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Owner's Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                  required
                />
              </div>
            </div>

            {/* Factory Name */}
            <div className="flex flex-col gap-1.5">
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
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                  required
                />
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-3 mt-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold shadow-md shadow-orange-500/20 active:scale-98 transition-all min-h-[48px] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {savingProfile ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              Save Details
            </button>

          </form>
        </div>

        {/* Security PIN Lock Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-orange-500" />
            Security PIN Shield
          </h3>
          
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-4 border border-slate-150 dark:border-slate-800/80 rounded-2xl">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-800 dark:text-white">4-Digit Opening PIN Lock</span>
                <span className="text-xs text-slate-500 mt-1">Requires PIN when opening the app</span>
              </div>
              
              <button
                onClick={handleTogglePin}
                className={`w-12 h-6 rounded-full p-1 transition-colors duration-250 cursor-pointer ${
                  pinEnabled ? "bg-orange-500" : "bg-slate-350 dark:bg-slate-700"
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform duration-250 ${
                  pinEnabled ? "translate-x-6" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Set PIN Form */}
            {settingPin && (
              <form onSubmit={handleSavePin} className="border border-dashed border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col gap-3 animate-slide-in">
                <span className="text-xs font-bold text-orange-500 uppercase tracking-wide">
                  Configure PIN Code
                </span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Enter PIN</label>
                    <input
                      type="password"
                      maxLength="4"
                      value={inputPin}
                      onChange={(e) => setInputPin(e.target.value.replace(/\D/g, ""))}
                      placeholder="XXXX"
                      inputMode="numeric"
                      className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl font-bold text-center text-slate-800 dark:text-white tracking-widest min-h-[40px]"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Confirm PIN</label>
                    <input
                      type="password"
                      maxLength="4"
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
                      placeholder="XXXX"
                      inputMode="numeric"
                      className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl font-bold text-center text-slate-800 dark:text-white tracking-widest min-h-[40px]"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() => { setSettingPin(false); setInputPin(""); setConfirmPin(""); }}
                    className="px-3.5 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold shadow shadow-orange-500/10 cursor-pointer"
                  >
                    Activate Lock
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Firebase Cloud Sync Configurations */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4 md:col-span-2">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-3">
            <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-orange-500" />
              Firebase Database Integration
            </h3>
            
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="text-xs font-bold text-slate-500 hover:text-orange-500 flex items-center gap-1 cursor-pointer"
            >
              {showConfig ? (
                <>
                  <EyeOff className="w-4 h-4" /> Hide Setup Form
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" /> View Setup Form
                </>
              )}
            </button>
          </div>

          {/* Sync Status Badge */}
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            localStorage.getItem("FB_API_KEY") 
              ? "bg-emerald-50 border-emerald-250 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900/50 dark:text-emerald-400"
              : "bg-amber-50 border-amber-250 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/50 dark:text-amber-400"
          }`}>
            <div className="flex gap-3 items-start">
              <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <span className="text-sm font-bold">
                  {localStorage.getItem("FB_API_KEY") ? "Live Sync Mode Connected" : "Local Sandbox Demo Mode"}
                </span>
                <span className="text-xs opacity-80 mt-1 max-w-lg">
                  {localStorage.getItem("FB_API_KEY") 
                    ? "Your database is synced to the cloud on your Firebase database. All changes persist automatically." 
                    : "Data is running locally in your browser memory (localStorage). To sync data with a secure server, paste your Firebase SDK credentials below."}
                </span>
              </div>
            </div>
            
            {localStorage.getItem("FB_API_KEY") && (
              <button
                onClick={handleClearFirebaseConfig}
                className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-rose-500 hover:text-white border border-slate-200 dark:border-slate-800 text-rose-500 text-xs font-extrabold rounded-xl transition-all duration-200 min-h-[38px] cursor-pointer"
              >
                Disconnect Sync
              </button>
            )}
          </div>

          {/* Configuration Form */}
          {showConfig && (
            <form onSubmit={handleSaveFirebaseConfig} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2 animate-slide-in">
              
              {/* API Key */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Firebase API Key *</label>
                <input
                  type="text"
                  value={fbApiKey}
                  onChange={(e) => setFbApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px]"
                  required
                />
              </div>

              {/* Project ID */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Project ID *</label>
                <input
                  type="text"
                  value={fbProjectId}
                  onChange={(e) => setFbProjectId(e.target.value)}
                  placeholder="my-brick-factory-123"
                  className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px]"
                  required
                />
              </div>

              {/* Auth Domain */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Auth Domain</label>
                <input
                  type="text"
                  value={fbAuthDomain}
                  onChange={(e) => setFbAuthDomain(e.target.value)}
                  placeholder="my-brick-factory-123.firebaseapp.com"
                  className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px]"
                />
              </div>

              {/* Storage Bucket */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Storage Bucket</label>
                <input
                  type="text"
                  value={fbStorageBucket}
                  onChange={(e) => setFbStorageBucket(e.target.value)}
                  placeholder="my-brick-factory-123.appspot.com"
                  className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px]"
                />
              </div>

              {/* Sender ID */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Messaging Sender ID</label>
                <input
                  type="text"
                  value={fbMessagingSenderId}
                  onChange={(e) => setFbMessagingSenderId(e.target.value)}
                  placeholder="87654321098"
                  className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px]"
                />
              </div>

              {/* App ID */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">App ID</label>
                <input
                  type="text"
                  value={fbAppId}
                  onChange={(e) => setFbAppId(e.target.value)}
                  placeholder="1:87654321098:web:abcdef..."
                  className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px]"
                />
              </div>

              {/* Save Credentials Button */}
              <button
                type="submit"
                className="w-full py-3 mt-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-500/10 active:scale-98 transition-all min-h-[48px] flex items-center justify-center gap-1.5 cursor-pointer sm:col-span-2"
              >
                <RefreshCw className="w-5 h-5" />
                Connect Live Firebase Database
              </button>

            </form>
          )}
        </div>

      </div>

    </div>
  );
};

export default Settings;
