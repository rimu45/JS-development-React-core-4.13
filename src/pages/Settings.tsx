import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useOutletContext } from "react-router";
import { updateUser } from "../api";
import type { SettingsFormData, User } from "../types";

function Settings() {
  const { token, setToken, user, setUser } = useOutletContext<{
    token: string | null;
    setToken: (token: string | null) => void;
    user: User | null;
    setUser: (user: User | null) => void;
  }>();

  const [success, setSuccess] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormData>({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      image: "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        username: user.username,
        email: user.email,
        password: "",
        image: user.image || "",
      });
    }
  }, [user, reset]);

  const imageUrl = useWatch({
    control,
    name: "image",
  });

  async function onSubmit(data: SettingsFormData) {
    if (!token) return;

    setSuccess("");

    try {
      const result = await updateUser(token, data);

      setUser(result.user);

      if (result.user.token !== token) {
        localStorage.setItem("token", result.user.token);
        setToken(result.user.token);
      }

      reset({
        username: result.user.username,
        email: result.user.email,
        password: "",
        image: result.user.image || "",
      });

      setSuccess("Your settings have been updated successfully.");
    } catch (e) {
      setError("root.server", {
        type: "server",
        message: e instanceof Error ? e.message : "Something went wrong.",
      });
    }
  }

  if (!user) {
    return (
      <p className="text-center mt-12 text-gray-500">Loading settings...</p>
    );
  }

  const inputStyles =
    "w-full border border-gray-300 rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-green-500";

  const errorStyles = "text-red-500 text-sm mt-1";

  return (
    <div className="max-w-xl mx-auto mt-12 px-5 mb-12">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8">
        <h1 className="text-2xl font-semibold text-gray-800 text-center mb-8">
          Profile Settings
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-700">
              Username
            </label>

            <input
              type="text"
              {...register("username", {
                required: "Username is required",
                validate: (value) =>
                  value.trim().length > 0 || "Username cannot be empty",
              })}
              className={inputStyles}
            />

            {errors.username && (
              <p className={errorStyles}>{errors.username.message}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>

            <input
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address",
                },
              })}
              className={inputStyles}
            />

            {errors.email && (
              <p className={errorStyles}>{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              New Password
            </label>

            <input
              type="password"
              placeholder="Leave empty to keep your current password"
              {...register("password", {
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
                maxLength: {
                  value: 40,
                  message: "Password cannot exceed 40 characters",
                },
              })}
              className={inputStyles}
            />

            {errors.password && (
              <p className={errorStyles}>{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Avatar URL
            </label>

            <input
              type="text"
              placeholder="https://example.com/avatar.jpg"
              {...register("image", {
                validate: (value) => {
                  if (!value) return true;

                  try {
                    const url = new URL(value);
                    return (
                      ["http:", "https:"].includes(url.protocol) ||
                      "Enter a valid image URL"
                    );
                  } catch {
                    return "Enter a valid image URL";
                  }
                },
              })}
              className={inputStyles}
            />

            {errors.image && (
              <p className={errorStyles}>{errors.image.message}</p>
            )}

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-500 mb-2">Avatar Preview</p>

              <img
                src={imageUrl || "/default-avatar.svg"}
                alt="Avatar preview"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/default-avatar.svg";
                }}
                className="w-24 h-24 rounded-full object-cover mx-auto border border-gray-200"
              />
            </div>
          </div>

          {errors.root?.server && (
            <p className="text-red-500 text-sm">{errors.root.server.message}</p>
          )}

          {success && <p className="text-green-600 text-sm">{success}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-green-600 text-white py-2 font-medium hover:bg-green-700 transition disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Update Settings"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Settings;
