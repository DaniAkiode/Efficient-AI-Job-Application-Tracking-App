import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getVacancy } from "@/lib/vacancy-data";
import { updateVacancy } from "../../actions";
import { VacancyForm } from "../../vacancy-form";
import styles from "../../vacancies.module.css";

type Props = PageProps<"/vacancies/[id]/edit">;

export const metadata: Metadata = { title: "Edit vacancy" };

export default function EditVacancyPage({ params }: Props) {
  return (
    <>
      <div className={styles.heading}>
        <h1>Edit vacancy</h1>
      </div>
      <Suspense fallback={<p className={styles.muted}>Loading vacancy…</p>}>
        <EditForm params={params} />
      </Suspense>
    </>
  );
}

async function EditForm({ params }: Pick<Props, "params">) {
  const vacancy = await getVacancy((await params).id);
  if (!vacancy) notFound();

  const { id, title, location, job_type, salary, description } = vacancy;

  return (
    <VacancyForm
      action={updateVacancy.bind(null, id)}
      vacancy={{ title, location, job_type, salary, description }}
      submitLabel="Save changes"
      cancelHref={`/vacancies/${id}`}
    />
  );
}
