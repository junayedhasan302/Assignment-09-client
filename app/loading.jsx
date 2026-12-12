import { LoadingPizza } from "@/components/ui/LoadingPizza";

export default function GlobalLoading() {
  return (
    <div className="flex flex-1 items-center justify-center py-24">
      <LoadingPizza label="Firing up P For Pizza..." size={92} />
    </div>
  );
}
