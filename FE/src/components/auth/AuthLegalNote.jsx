import { Link } from "react-router-dom";

function AuthLegalNote() {
  return (
    <p className="auth-split__legal">
      By continuing, you allow us to contact and assist in availing Payment services.{" "}
      <Link className="ui-link" to="/terms">
        T&amp;C
      </Link>{" "}
      and{" "}
      <Link className="ui-link" to="/privacy">
        Privacy Policy
      </Link>{" "}
      apply.
    </p>
  );
}

export default AuthLegalNote;
