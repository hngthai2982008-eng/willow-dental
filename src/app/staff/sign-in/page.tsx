import { Folio } from "../../components/Folio";
import { SignIn } from "../StaffControls";
export const metadata = { title: "Staff sign-in", robots: { index: false } };
export default function Login() {
  return (
    <Folio title="Staff sign-in">
      <SignIn />
    </Folio>
  );
}
