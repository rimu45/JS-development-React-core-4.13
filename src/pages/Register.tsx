import { useForm } from "react-hook-form";
import type { RegisterFormData } from "../types.ts";
import { registerUser } from "../api.ts";
import { Link, useNavigate } from "react-router";
import { useOutletContext } from "react-router";
import { useState } from "react";
import styles from "../components/Form.module.css";

function Register() {
  const { setToken } = useOutletContext<{
    token: string | null;
    setToken: (token: string | null) => void;
  }>();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>();

  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  async function onSubmit(data: RegisterFormData) {
    setServerError(null);

    try {
      const result = await registerUser(data);
      localStorage.setItem("token", result.user.token);
      setToken(result.user.token);
      navigate("/");
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-md mx-auto mt-10 px-4 flex flex-col gap-4"
    >
      <h2 className="text-4xl text-center font-light mb-2">Sign up</h2>

      <Link
        to="/sign-in"
        className="text-center text-green-600 hover:text-green-700"
      >
        Have an account?
      </Link>

      <input
        type="text"
        {...register("username", {
          required: "Username is required",
          minLength: {
            value: 3,
            message: "At least 3 characters.",
          },
          maxLength: {
            value: 20,
            message: "Maximum 20 characters.",
          },
        })}
        placeholder="Username"
        className={`w-full rounded-md border px-4 py-3 outline-none ${
          serverError?.includes("username")
            ? "border-red-500 focus:ring-1 focus:ring-red-500"
            : "border-gray-300 focus:border-green-600 focus:ring-1 focus:ring-green-600"
        }`}
      />

      {errors.username && (
        <p className="text-red-500 text-sm">{errors.username.message}</p>
      )}

      <input
        type="email"
        {...register("email", {
          required: "Email is required",
          pattern: {
            value: /^\S+@\S+\.\S+$/,
            message: "Please enter a valid email address",
          },
        })}
        placeholder="Email"
        className={`w-full rounded-md border px-4 py-3 outline-none ${
          serverError?.includes("email")
            ? "border-red-500 focus:ring-1 focus:ring-red-500"
            : "border-gray-300 focus:border-green-600 focus:ring-1 focus:ring-green-600"
        }`}
      />

      {errors.email && (
        <p className="text-red-500 text-sm">{errors.email.message}</p>
      )}

      <input
        type="password"
        {...register("password", {
          required: "Password is required",
          minLength: {
            value: 6,
            message: "Password must be at least 6 characters",
          },
          maxLength: {
            value: 40,
            message: "Password must not exceed 40 characters",
          },
        })}
        placeholder="Password"
        className={styles.input}
      />

      {errors.password && (
        <p className="text-red-500 text-sm">{errors.password.message}</p>
      )}

      <input
        type="password"
        {...register("confirmPassword", {
          required: "Please confirm your password",
          validate: (value) =>
            value === getValues("password") || "Passwords do not match",
        })}
        placeholder="Confirm password"
        className={styles.input}
      />

      {errors.confirmPassword && (
        <p className="text-red-500 text-sm">{errors.confirmPassword.message}</p>
      )}

      <label className="flex items-center gap-2 text-sm text-gray-600">
        <input
          type="checkbox"
          {...register("agreement", {
            validate: (value) => value || "You must accept the agreement.",
            deps: ["password"],
          })}
          className="h-4 w-4 accent-green-600"
        />
        I agree to the terms and conditions.
      </label>

      {errors.agreement && (
        <p className="text-red-500 text-sm">{errors.agreement.message}</p>
      )}

      {serverError && (
        <p className="text-red-500 text-sm">
          {serverError.includes("username")
            ? "This username is already taken."
            : serverError.includes("email")
              ? "This email is already registered."
              : serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="self-end bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white px-6 py-3 mb-5 rounded text-lg"
      >
        {isSubmitting ? "Registering..." : "Register"}
      </button>
    </form>
  );
}

export default Register;
