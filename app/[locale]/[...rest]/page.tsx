import { notFound } from "next/navigation";

// Unknown paths inside a language show that language's 404.
export default function CatchAll() {
  notFound();
}
