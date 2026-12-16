import CustomerProfile from "../components/CustomerProfile";

function ProfilePage() {
  return (
    <div>
      <p className="eyebrow">Your profile</p>
      <h1 className="page-title">My profile</h1>
      <p className="page-subtitle">Manage your customer profile and preferences.</p>

      <CustomerProfile />
    </div>
  );
}

export default ProfilePage;
