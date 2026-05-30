import { useState, useEffect } from "react";
import { Lock, Delete } from "lucide-react";

export const PinLockShield = ({ children }) => {
  const savedPin = localStorage.getItem("app_pin");
  const [pin, setPin] = useState("");
  const [isLocked, setIsLocked] = useState(!!savedPin);
  const [error, setError] = useState(false);

  useEffect(() => {
    const handleFocus = () => {
      const activePin = localStorage.getItem("app_pin");
      if (activePin) {
        setIsLocked(true);
      }
    };

    window.addEventListener("focus", handleFocus);
    // Listen to visibilitychange too (useful on mobile devices when locking screen)
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && localStorage.getItem("app_pin")) {
        setIsLocked(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [savedPin]);

  const handleKeyPress = (num) => {
    setError(false);
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      
      // Auto-validate when 4th digit is pressed
      if (newPin.length === 4) {
        if (newPin === savedPin) {
          setIsLocked(false);
          setPin("");
        } else {
          // Shake effect
          setError(true);
          setTimeout(() => setPin(""), 500); // clear pin after short delay
        }
      }
    }
  };

  const handleDelete = () => {
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
    }
  };

  if (!isLocked || !savedPin) {
    return children;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col items-center justify-center p-6 text-white select-none">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        
        {/* Lock Header */}
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-orange-500/30 animate-pulse">
            <Lock className="w-8 h-8 stroke-[2.5]" />
          </div>
          <h2 className="text-xl font-bold mt-2">App Locked</h2>
          <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase">
            Enter 4-Digit PIN to Open
          </p>
        </div>

        {/* PIN Indicators */}
        <div className={`flex justify-center gap-6 my-4 ${error ? "animate-shake" : ""}`}>
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                index < pin.length
                  ? "bg-orange-500 border-orange-500 scale-110"
                  : error
                  ? "border-rose-500 bg-rose-500/20"
                  : "border-slate-600 bg-transparent"
              }`}
            />
          ))}
        </div>

        {/* Error text */}
        {error && (
          <p className="text-sm font-bold text-rose-500 -mt-2 animate-bounce">
            Incorrect PIN. Try again.
          </p>
        )}

        {/* Custom Numeric Keypad */}
        <div className="grid grid-cols-3 gap-4 w-full px-4 mt-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyPress(num.toString())}
              className="h-16 rounded-full border border-slate-800 bg-slate-850 hover:bg-slate-800 text-2xl font-bold flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
            >
              {num}
            </button>
          ))}
          
          {/* Empty Space or Clear */}
          <button
            onClick={() => setPin("")}
            className="h-16 rounded-full text-slate-400 hover:text-white text-sm font-bold flex items-center justify-center cursor-pointer"
          >
            Clear
          </button>
          
          {/* Zero */}
          <button
            onClick={() => handleKeyPress("0")}
            className="h-16 rounded-full border border-slate-800 bg-slate-850 hover:bg-slate-800 text-2xl font-bold flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
          >
            0
          </button>
          
          {/* Backspace */}
          <button
            onClick={handleDelete}
            className="h-16 rounded-full border border-slate-800 bg-slate-850 hover:bg-slate-800 text-xl font-bold flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>

      </div>
    </div>
  );
};

// Add custom shake styles
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-6px); }
    75% { transform: translateX(6px); }
  }
  .animate-shake {
    animation: shake 0.2s ease-in-out 2;
  }
`;
document.head.appendChild(styleSheet);

export default PinLockShield;
