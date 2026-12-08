import type { Metadata } from "next";
import { createVacancy } from "../actions";
import { VacancyForm } from "../vacancy-form";
import styles from "../vacancies.module.css";

export const metadata: Metadata = { title: "New vacancy" };

export default function NewVacancyPage() {
  return (
    <>
      <div className={styles.heading}>
        <h1>New vacancy</h1>
      </div>
      <VacancyForm
        action={createVacancy}
        submitLabel="Save draft"
        cancelHref="/vacancies"
      />
    </>
  );
}
