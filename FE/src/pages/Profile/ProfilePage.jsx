import { useMemo, useRef, useState } from "react";
import {
  FiCalendar,
  FiCamera,
  FiEdit2,
  FiMail,
  FiMapPin,
  FiPhone,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import { getUserEmail, getUserRole } from "../../utils/authStorage";
import {
  getKycStatusLabel,
  getMerchantOnboarding,
  KYC_STATUS,
} from "../../utils/onboardingStorage";
import {
  getUserProfile,
  readAvatarFile,
  saveUserProfile,
} from "../../utils/profileStorage";
import { showServerErrorToast, showServerSuccessToast } from "../../utils/toast";
import "../../styles/dashboard-home.css";
import "../../styles/profile.css";

const DEPARTMENTS = [
  "Management",
  "Operations",
  "Finance",
  "Engineering",
  "Customer Support",
];

// Three fields per group, so every row of the form is full.
const SECTIONS = [
  {
    title: "Identity",
    fields: [
      { name: "fullName", label: "Full name", autoComplete: "name" },
      { name: "username", label: "Username", autoComplete: "username" },
      { name: "dateOfBirth", label: "Date of birth", type: "date" },
    ],
  },
  {
    title: "Contact",
    fields: [
      { name: "email", label: "Email address", type: "email", autoComplete: "email" },
      { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel" },
      { name: "location", label: "Location" },
    ],
  },
  {
    title: "Work",
    fields: [
      { name: "jobTitle", label: "Job title" },
      { name: "department", label: "Department", options: DEPARTMENTS },
      { name: "joinDate", label: "Join date", type: "date" },
    ],
  },
];

// "2024-01-15" becomes "15 Jan 2024". Anything else is shown as it is.
function formatDate(value) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? new Date(`${value}T00:00:00`) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : value;
}

const COUNTED_FIELDS = [...SECTIONS.flatMap((section) => section.fields.map((field) => field.name)), "bio"];

function ProfilePage() {
  const userRole = getUserRole();
  const isAdmin = userRole === "admin";
  const initialEmail = getUserEmail();
  const onboarding = getMerchantOnboarding(initialEmail);

  const [savedProfile, setSavedProfile] = useState(() => getUserProfile(initialEmail));
  const [formData, setFormData] = useState(savedProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  const profileLetter = useMemo(() => {
    const normalized = String(formData.fullName || "").trim();
    return normalized ? normalized.charAt(0).toUpperCase() : "U";
  }, [formData.fullName]);

  const kycLabel = onboarding
    ? getKycStatusLabel(onboarding.kycStatus)
    : isAdmin
      ? "Active"
      : "Fully Verified";

  const isActive =
    isAdmin || !onboarding || onboarding.kycStatus === KYC_STATUS.APPROVED;

  const filled = COUNTED_FIELDS.filter((name) => String(formData[name] ?? "").trim()).length;
  const completeness = Math.round((filled / COUNTED_FIELDS.length) * 100);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleStartEdit = () => {
    setFormData(savedProfile);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData(savedProfile);
    setIsEditing(false);
  };

  const handleAvatarPick = () => {
    if (!isEditing) {
      return;
    }
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    try {
      const avatarUrl = await readAvatarFile(file);
      setFormData((previous) => ({ ...previous, avatarUrl }));
    } catch (error) {
      showServerErrorToast(error.message || "Could not upload profile image.");
    }
  };

  const handleRemoveAvatar = () => {
    setFormData((previous) => ({ ...previous, avatarUrl: null }));
  };

  const handleSave = async () => {
    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();

    if (!fullName) {
      showServerErrorToast("Full name is required.");
      return;
    }

    if (!email) {
      showServerErrorToast("Email address is required.");
      return;
    }

    setIsSaving(true);

    try {
      const updated = saveUserProfile(
        {
          ...formData,
          fullName,
          email,
          phone: formData.phone.trim(),
          username: formData.username.trim(),
          location: formData.location.trim(),
          bio: formData.bio.trim(),
        },
        savedProfile.email,
      );

      setSavedProfile(updated);
      setFormData(updated);
      setIsEditing(false);
      showServerSuccessToast("Profile updated successfully.");
    } catch {
      showServerErrorToast("Could not save profile changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const details = [
    { label: "Email", value: formData.email, Icon: FiMail },
    { label: "Phone", value: formData.phone, Icon: FiPhone },
    { label: "Location", value: formData.location, Icon: FiMapPin },
    { label: "Joined", value: formatDate(formData.joinDate), Icon: FiCalendar },
  ];

  const renderField = (field) => {
    const common = {
      id: `profile-${field.name}`,
      className: "ui-input",
      name: field.name,
      value: formData[field.name] ?? "",
      onChange: handleChange,
      disabled: !isEditing,
    };

    return (
      <div className="ui-field" key={field.name}>
        <label className="ui-label" htmlFor={common.id}>
          {field.label}
        </label>
        {field.options ? (
          <select {...common}>
            {field.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : (
          <input {...common} type={field.type || "text"} autoComplete={field.autoComplete} />
        )}
      </div>
    );
  };

  return (
    <section className="dash-home pf-page">
      <h1 className="ui-visually-hidden">My profile</h1>

      <div className="pf-grid">
        <aside className="dash-card pf-summary">
          <div className="pf-summary__head">
            <div className={`pf-avatar${formData.avatarUrl ? " has-image" : ""}`}>
              {formData.avatarUrl ? (
                <img src={formData.avatarUrl} alt={formData.fullName} />
              ) : (
                <span aria-hidden="true">{profileLetter}</span>
              )}
              {isEditing ? (
                <>
                  <button
                    type="button"
                    className="pf-avatar__camera"
                    onClick={handleAvatarPick}
                    aria-label="Upload profile photo"
                  >
                    <FiCamera aria-hidden="true" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="pf-avatar__input"
                    onChange={handleAvatarChange}
                  />
                </>
              ) : null}
            </div>

            {isEditing && formData.avatarUrl ? (
              <button type="button" className="pf-avatar__remove" onClick={handleRemoveAvatar}>
                <FiTrash2 aria-hidden="true" />
                Remove photo
              </button>
            ) : null}

            <h2 className="pf-summary__name">{formData.fullName}</h2>
            <p className="pf-summary__role">
              {[formData.jobTitle, formData.department].filter(Boolean).join(" · ")}
            </p>
            <span className={`pf-status${isActive ? " is-active" : ""}`}>
              <i aria-hidden="true" />
              {isActive ? "Active" : kycLabel}
            </span>
          </div>

          <dl className="pf-details">
            {details.map(({ label, value, Icon }) => (
              <div key={label}>
                <span className="pf-details__icon">
                  <Icon size={17} aria-hidden="true" />
                </span>
                <dt>{label}</dt>
                <dd>{value || "—"}</dd>
              </div>
            ))}
          </dl>

          <div className="pf-complete">
            <p>
              <strong>Profile {completeness}% complete</strong>
              <span>
                {filled} of {COUNTED_FIELDS.length} details
              </span>
            </p>
            <div
              className="pf-complete__bar"
              role="progressbar"
              aria-label="Profile completeness"
              aria-valuenow={completeness}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${completeness}%` }} />
            </div>
          </div>
        </aside>

        <article className="dash-card pf-panel">
          <header className="pf-panel__head">
            <span className="pf-panel__icon">
              <FiUser size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="pf-panel__title">Personal information</h2>
              <p className="pf-panel__subtitle">
                {isEditing ? "Change your details, then save" : "Details used across your Casypay account"}
              </p>
            </div>
            {!isEditing ? (
              <button type="button" className="ui-btn ui-btn--primary pf-panel__edit" onClick={handleStartEdit}>
                <FiEdit2 aria-hidden="true" />
                Edit profile
              </button>
            ) : null}
          </header>

          <div className={`pf-form${isEditing ? " is-editing" : ""}`}>
            {SECTIONS.map((section) => (
              <fieldset className="pf-section" key={section.title}>
                <legend className="pf-section__title">{section.title}</legend>
                <div className="pf-section__grid">{section.fields.map(renderField)}</div>
              </fieldset>
            ))}

            <fieldset className="pf-section">
              <legend className="pf-section__title">About</legend>
              <div className="ui-field">
                <label className="ui-label" htmlFor="profile-bio">
                  Bio
                </label>
                <textarea
                  id="profile-bio"
                  className="ui-input pf-bio"
                  name="bio"
                  rows={4}
                  value={formData.bio}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
            </fieldset>
          </div>

          {isEditing ? (
            <div className="pf-actions">
              <button type="button" className="ui-btn ui-btn--secondary" onClick={handleCancel} disabled={isSaving}>
                Cancel
              </button>
              <button type="button" className="ui-btn ui-btn--primary" onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save changes"}
              </button>
            </div>
          ) : null}
        </article>
      </div>
    </section>
  );
}

export default ProfilePage;
