import { useForm } from "../hooks/useForm";
import { CIVIL_STATUSES, SEXES, type Resident, type ResidentBody } from "../types";
import { collectErrors, maxLength, mobileNumber, optionalEmail, pastDate, required } from "../utils/validation";
import { FormActions } from "./FormActions";
import { SelectField, TextField } from "./FormFields";

interface ResidentFormProps {
  /** Leave out when adding a new resident */
  resident?: Resident;
  submitLabel: string;
  cancelTo: string;
  onSubmit: (body: ResidentBody) => Promise<void>;
}

function validate(values: ResidentBody) {
  return collectErrors<ResidentBody>({
    firstName: required(values.firstName, "First name", 60),
    middleName: maxLength(values.middleName, "Middle name", 60),
    lastName: required(values.lastName, "Last name", 60),
    birthDate: pastDate(values.birthDate, "Birth date"),
    sex: values.sex ? undefined : "Choose Male or Female.",
    civilStatus: values.civilStatus ? undefined : "Choose a civil status.",
    address: required(values.address, "Address", 160),
    purok: required(values.purok, "Purok", 40),
    contactNumber: mobileNumber(values.contactNumber),
    email: optionalEmail(values.email),
  });
}

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export function ResidentForm({ resident, submitLabel, cancelTo, onSubmit }: ResidentFormProps) {
  const { values, errors, formError, saving, formRef, setValue, handleSubmit } = useForm<ResidentBody>({
    initialValues: {
      firstName: resident?.firstName ?? "",
      middleName: resident?.middleName ?? "",
      lastName: resident?.lastName ?? "",
      birthDate: resident?.birthDate ?? "",
      sex: resident?.sex ?? "",
      civilStatus: resident?.civilStatus ?? "",
      address: resident?.address ?? "",
      purok: resident?.purok ?? "",
      contactNumber: resident?.contactNumber ?? "",
      email: resident?.email ?? "",
    },
    validate,
    onSubmit,
  });

  return (
    <form ref={formRef} className="panel form" onSubmit={handleSubmit} noValidate>
      <fieldset>
        <legend>Personal details</legend>
        <div className="form-grid">
          <TextField label="First name" value={values.firstName} error={errors.firstName} onChange={(v) => setValue("firstName", v)} />
          <TextField label="Middle name" optional value={values.middleName} error={errors.middleName} onChange={(v) => setValue("middleName", v)} />
          <TextField label="Last name" value={values.lastName} error={errors.lastName} onChange={(v) => setValue("lastName", v)} />
          <TextField label="Birth date" type="date" value={values.birthDate} error={errors.birthDate} onChange={(v) => setValue("birthDate", v)} />
          <SelectField label="Sex" placeholder="Choose" options={toOptions(SEXES)} value={values.sex} error={errors.sex} onChange={(v) => setValue("sex", v)} />
          <SelectField label="Civil status" placeholder="Choose" options={toOptions(CIVIL_STATUSES)} value={values.civilStatus} error={errors.civilStatus} onChange={(v) => setValue("civilStatus", v)} />
        </div>
      </fieldset>
      <fieldset>
        <legend>Address and contact</legend>
        <div className="form-grid">
          <TextField label="House no. and street" value={values.address} error={errors.address} onChange={(v) => setValue("address", v)} />
          <TextField label="Purok" hint="Example: Purok 3" value={values.purok} error={errors.purok} onChange={(v) => setValue("purok", v)} />
          <TextField label="Contact number" type="tel" hint="Example: 09171234567" value={values.contactNumber} error={errors.contactNumber} onChange={(v) => setValue("contactNumber", v)} />
          <TextField label="Email" type="email" optional value={values.email} error={errors.email} onChange={(v) => setValue("email", v)} />
        </div>
      </fieldset>
      <FormActions submitLabel={submitLabel} saving={saving} cancelTo={cancelTo} error={formError} />
    </form>
  );
}
