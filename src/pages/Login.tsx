import { useForm } from "react-hook-form";
import type { LoginFormData } from "../types.ts";
import { loginUser } from "../api.ts";
import { Link, useNavigate } from "react-router";
import { useOutletContext } from "react-router";
import { useState } from "react";
import styles from "../components/Form.module.css";

function Login() {
  const { setToken } = useOutletContext<{
    token: string | null;
    setToken: (token: string | null) => void;
  }>();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>();

  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  async function onSubmit(data: LoginFormData) {
    setServerError(null);

    try {
      const result = await loginUser(data);
      localStorage.setItem("token", result.user.token);
      setToken(result.user.token);
      navigate("/");
    } catch (e) {
      setServerError(
        e instanceof Error
          ? e.message === "Invalid credentials"
            ? "Incorrect email or password. Please try again."
            : e.message
          : "Something went wrong",
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-md mx-auto mt-10 px-4 flex flex-col gap-4"
    >
      <h2 className="text-4xl text-center font-light mb-2">Sign in</h2>

      <Link
        to="/sign-up"
        className="text-center text-green-600 hover:text-green-700"
      >
        Need an account?
      </Link>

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
        className={styles.input}
      />

      {errors.email && (
        <p className="text-red-500 text-sm">{errors.email.message}</p>
      )}

      <input
        type="password"
        {...register("password", {
          required: "Password is required",
          minLength: {
            value: 8,
            message: "Password should be at least 8 characters.",
          },
        })}
        placeholder="Password"
       className={styles.input}
      />

      {errors.password && (
        <p className="text-red-500 text-sm">{errors.password.message}</p>
      )}

      {serverError && (
        <p className="text-red-500 text-sm">{serverError}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="self-end bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white px-6 py-3 rounded text-lg"
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}

export default Login;