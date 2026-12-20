import { useLocation, useNavigate } from "react-router";

function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();

  function handleBack() {
    if (location.key === "default") {
      navigate("/");
    } else {
      navigate(-1);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="px-4 py-2 text-sm text-green-700 transition-colors hover:text-green-900"
    >
      Go Back
    </button>
  );
}

export default BackButton;
