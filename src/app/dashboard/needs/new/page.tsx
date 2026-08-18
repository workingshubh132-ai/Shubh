import { requireCurrentUser } from "@/lib/auth";
import NeedForm from "@/components/NeedForm";

export default async function NewNeedPage() {
  const user = await requireCurrentUser();

  return (
    <div className="mx-auto w-full max-w-xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-semibold">Post what you need</h1>
      <NeedForm defaultIndustry={user.industry} />
    </div>
  );
}
