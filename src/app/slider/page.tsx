import { requireAdmin } from "@/app/lib/session";
import SliderForm from "@/components/SliderForm";


export default async function SliderPage() {
  const admin = await requireAdmin();
  return (
    <div>
      <h1> slider page </h1>
      <SliderForm />
    </div>
  );
}
