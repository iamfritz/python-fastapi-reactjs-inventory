import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex items-center justify-center gap-2 py-12">
      <LoaderCircle className="h-5 w-5 animate-spin" />
      <span>Loading...</span>
    </div>
  );
}
