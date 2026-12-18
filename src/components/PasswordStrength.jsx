import { CheckCircle, Circle } from "lucide-react";

export default function PasswordStrength({ password = "" }) {
  const rules = [
    {
      label: "At least 12 characters",
      valid: password.length >= 12,
    },
    {
      label: "Uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "Lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      label: "Number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "Special character",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const score = rules.filter((rule) => rule.valid).length;

  // Determine strength label
  let strengthLabel = "Very Weak";

  if (score === 5) {
    strengthLabel = "Very Strong";
  } else if (score >= 3) {
    strengthLabel = "Strong";
  } else if (score >= 2) {
    strengthLabel = "Moderate";
  }

  // Determine strength color
  let strengthColor = "bg-red-500";

  if (score === 5) {
    strengthColor = "bg-green-500";
  } else if (score >= 3) {
    strengthColor = "bg-blue-500";
  } else if (score >= 2) {
    strengthColor = "bg-yellow-500";
  }

  // Calculate progress percentage
  const percentage = (score / rules.length) * 100;

  return (
    <div className="mt-3 space-y-3">
      {/* Strength label */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Password Strength</span>

        <span className="text-sm font-semibold">
          {password ? strengthLabel : "Not entered"}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full rounded-full bg-gray-200">
        <div
          className={`h-full rounded-full transition-all duration-300 ${strengthColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Validation checklist */}
      <div className="space-y-1">
        {rules.map((rule) => (
          <div
            key={rule.label}
            className={`flex items-center gap-2 text-sm ${
              rule.valid ? "text-green-600" : "text-gray-500"
            }`}
          >
            {rule.valid ? <CheckCircle size={16} /> : <Circle size={16} />}

            <span>{rule.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
