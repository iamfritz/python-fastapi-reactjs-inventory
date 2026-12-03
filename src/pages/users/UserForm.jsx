import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { userService } from "../../services/userService";
import { getApiError } from "../../utils/apiError";

import Input from "../../components/Input";
import Button from "../../components/Button";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";

const initialForm = {
  name: "",
  email: "",
};

export default function UserForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setError("");
    setLoadFailed(false);

    if (!id) {
      setForm(initialForm);
      setLoading(false);
      return;
    }

    setLoading(true);

    userService
      .getById(id, { signal: controller.signal })
      .then((user) => {
        if (!controller.signal.aborted) {
          setForm({
            name: user.name,
            email: user.email,
          });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getApiError(err));
          setLoadFailed(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
    };

    try {
      if (id) {
        await userService.update(id, payload);
      } else {
        await userService.create(payload);
      }

      navigate("/users");
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">{id ? "Edit User" : "Create User"}</h1>

      <ErrorMessage message={error} />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      >
        <Input
          label="Full Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          minLength={2}
          maxLength={100}
          required
        />

        <Input
          label="Email Address"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          maxLength={255}
          required
        />

        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => navigate("/users")}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button type="submit" disabled={saving || loadFailed}>
            {saving ? "Saving..." : "Save User"}
          </Button>
        </div>
      </form>
    </div>
  );
}
