import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Combobox } from '@/components/ui/Combobox'
import { FileInput } from '@/components/ui/FileInput'
import { FormSection } from '@/components/ui/FormSection'
import { FormField } from '@/components/ui/FormField'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { StickyActionBar } from '@/components/ui/StickyActionBar'
import { toast } from '@/components/ui/toast'
import { isSuperAdmin } from '@/features/auth'
import { toOptions, useClassOptions, useInstituteOptions, useSectionOptions } from '@/features/lookups'
import { useAuth } from '@/hooks/useAuth'
import { applyFieldErrors } from '@/services/api-error'
import { toApiDateTime, todayInputValue } from '@/utils/dates'
import { checkFile, FILE_RULES } from '@/utils/files'
import { academicSessions } from '@/utils/sessions'
import { useAdmissionDefaults, useSaveStudent } from '../hooks/useStudentRegistration'
import {
  BLOOD_GROUPS,
  CONCESSION_TYPES,
  GENDERS,
  GUARDIAN_TYPES,
  RELIGIONS,
  STUDENT_CATEGORIES,
} from '../types/student.types'

const text = (max: number) => z.string().max(max, `Use ${max} characters or fewer.`)
const required = (message: string, max: number) => z.string().trim().min(1, message).max(max, `Use ${max} characters or fewer.`)
const optionalEmail = z.union([z.literal(''), z.email('Enter a valid email address.')])
const photo = z
  .instanceof(File)
  .nullable()
  .superRefine((file, ctx) => {
    const problem = checkFile(file, FILE_RULES.photo)

    if (problem) {
      ctx.addIssue({ code: 'custom', message: problem })
    }
  })

// The API's SaveStudentRequest rules; field names match its (case-insensitive) error keys.
function admissionSchema(choosesInstitute: boolean) {
  return z.object({
    instituteId: choosesInstitute ? z.string().min(1, 'Select an institute.') : z.string(),
    admissionNumber: required('Admission number is required.', 50),
    rollNumber: text(50),
    admissionSession: text(50),
    classId: z.string().min(1, 'Please select a class.'),
    section: text(50),
    admissionDate: z.string().min(1, 'Admission date is required.'),
    studentPhoto: photo,

    firstName: required('First name is required.', 100),
    lastName: text(100),
    gender: z.union([z.literal(''), z.enum(GENDERS)]).refine((gender) => gender.length > 0, 'Select a gender.'),
    dateOfBirth: z.string().min(1, 'Date of birth is required.'),
    category: text(50),
    religion: text(50),
    caste: text(50),
    bloodGroup: text(10),
    height: text(20),
    weight: text(20),
    bFormCnic: text(20),
    cardId: text(50),

    mobileNumber: required('Mobile number is required.', 20),
    whatsappNumber: text(20),
    email: optionalEmail,

    familyNo: text(50),
    isFamilyHead: z.string(),
    asOnDate: z.string(),
    refBy: text(100),
    lastClassAttended: text(100),
    previousSchoolDetails: text(500),

    fatherName: text(100),
    fatherCnic: text(20),
    fatherPhone: text(20),
    fatherOccupation: text(100),
    fatherPhoto: photo,
    motherName: text(100),
    motherCnic: text(20),
    motherPhone: text(20),
    motherOccupation: text(100),
    motherPhoto: photo,

    guardianType: z.enum(GUARDIAN_TYPES),
    guardianName: required('Guardian name is required.', 100),
    guardianRelation: text(50),
    guardianEmail: optionalEmail,
    guardianPhone: required('Guardian phone is required.', 20),
    guardianOccupation: text(100),
    guardianAddress: text(500),
    guardianPhoto: photo,

    concessionType: text(100),
    concessionValidTill: z.string(),
    tuitionFeeHead: text(100),
    admissionHead: text(100),
    admissionDiscount: z.string().refine((value) => value === '' || (Number(value) >= 0 && Number(value) <= 100_000_000), 'Enter a valid amount.'),
    termsAndConditions: text(1000),
  })
}

type AdmissionForm = z.infer<ReturnType<typeof admissionSchema>>

const EMPTY: AdmissionForm = {
  instituteId: '',
  admissionNumber: '',
  rollNumber: '',
  admissionSession: academicSessions()[1],
  classId: '',
  section: '',
  admissionDate: todayInputValue(),
  studentPhoto: null,
  firstName: '',
  lastName: '',
  gender: '',
  dateOfBirth: '',
  category: '',
  religion: '',
  caste: '',
  bloodGroup: '',
  height: '',
  weight: '',
  bFormCnic: '',
  cardId: '',
  mobileNumber: '',
  whatsappNumber: '',
  email: '',
  familyNo: '',
  isFamilyHead: '',
  asOnDate: '',
  refBy: '',
  lastClassAttended: '',
  previousSchoolDetails: '',
  fatherName: '',
  fatherCnic: '',
  fatherPhone: '',
  fatherOccupation: '',
  fatherPhoto: null,
  motherName: '',
  motherCnic: '',
  motherPhone: '',
  motherOccupation: '',
  motherPhoto: null,
  guardianType: GUARDIAN_TYPES[0],
  guardianName: '',
  guardianRelation: '',
  guardianEmail: '',
  guardianPhone: '',
  guardianOccupation: '',
  guardianAddress: '',
  guardianPhoto: null,
  concessionType: '',
  concessionValidTill: '',
  tuitionFeeHead: '',
  admissionHead: '',
  admissionDiscount: '',
  termsAndConditions: '',
}

const FIELD_NAMES = Object.keys(EMPTY) as (keyof AdmissionForm)[]

// Empty text becomes "not sent", so the API keeps its defaults.
const optional = (value: string) => value.trim() || undefined

interface StudentAdmissionFormProps {
  onSaved: () => void
  onCancel: () => void
}

/**
 * The full admission form (PUT /api/v1/students, multipart with up to four photos).
 */
export function StudentAdmissionForm({ onSaved, onCancel }: StudentAdmissionFormProps) {
  const { user } = useAuth()
  const choosesInstitute = isSuperAdmin(user)

  const saveStudent = useSaveStudent()
  const admissionDefaults = useAdmissionDefaults()

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<AdmissionForm>({ resolver: zodResolver(admissionSchema(choosesInstitute)), defaultValues: EMPTY })

  const instituteId = Number(useWatch({ control, name: 'instituteId' })) || undefined
  const classId = Number(useWatch({ control, name: 'classId' })) || undefined
  const instituteReady = !choosesInstitute || instituteId !== undefined

  const institutes = useInstituteOptions(choosesInstitute)
  const classes = useClassOptions(choosesInstitute ? instituteId : undefined, instituteReady)
  const sections = useSectionOptions(classId, classId !== undefined)

  const instituteOptions = useMemo(() => toOptions(institutes.data), [institutes.data])
  const classOptions = useMemo(() => toOptions(classes.data), [classes.data])
  // The API stores a student's section by name.
  const sectionOptions = useMemo(() => sections.data?.map(({ name }) => ({ value: name, label: name })), [sections.data])

  const lastAdmissionNumber = admissionDefaults.data?.lastAdmissionNumber
  const lastRollNumber = admissionDefaults.data?.lastRollNumber

  // Choosing Father or Mother as guardian fills the guardian's details from theirs.
  const copyParentToGuardian = (guardianType: string) => {
    const parent = guardianType === 'Father' ? 'father' : guardianType === 'Mother' ? 'mother' : null

    if (!parent) {
      return
    }

    setValue('guardianName', getValues(`${parent}Name`))
    setValue('guardianPhone', getValues(`${parent}Phone`))
    setValue('guardianOccupation', getValues(`${parent}Occupation`))
    setValue('guardianRelation', guardianType)
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveStudent.mutateAsync({
        fields: {
          InstituteId: choosesInstitute ? Number(values.instituteId) : undefined,
          AdmissionNumber: values.admissionNumber.trim(),
          RollNumber: optional(values.rollNumber),
          AdmissionSession: optional(values.admissionSession),
          ClassId: Number(values.classId),
          Section: optional(values.section),
          AdmissionDate: toApiDateTime(values.admissionDate) ?? undefined,
          FirstName: values.firstName.trim(),
          LastName: optional(values.lastName),
          Gender: values.gender || undefined,
          DateOfBirth: toApiDateTime(values.dateOfBirth) ?? undefined,
          Category: optional(values.category),
          Religion: optional(values.religion),
          Caste: optional(values.caste),
          BloodGroup: optional(values.bloodGroup),
          Height: optional(values.height),
          Weight: optional(values.weight),
          BFormCnic: optional(values.bFormCnic),
          CardId: optional(values.cardId),
          MobileNumber: values.mobileNumber.trim(),
          WhatsappNumber: optional(values.whatsappNumber),
          Email: optional(values.email),
          FamilyNo: optional(values.familyNo),
          IsFamilyHead: values.isFamilyHead === '' ? undefined : values.isFamilyHead === 'true',
          AsOnDate: toApiDateTime(values.asOnDate) ?? undefined,
          RefBy: optional(values.refBy),
          LastClassAttended: optional(values.lastClassAttended),
          PreviousSchoolDetails: optional(values.previousSchoolDetails),
          FatherName: optional(values.fatherName),
          FatherCnic: optional(values.fatherCnic),
          FatherPhone: optional(values.fatherPhone),
          FatherOccupation: optional(values.fatherOccupation),
          MotherName: optional(values.motherName),
          MotherCnic: optional(values.motherCnic),
          MotherPhone: optional(values.motherPhone),
          MotherOccupation: optional(values.motherOccupation),
          GuardianType: values.guardianType,
          GuardianName: values.guardianName.trim(),
          GuardianRelation: optional(values.guardianRelation),
          GuardianEmail: optional(values.guardianEmail),
          GuardianPhone: values.guardianPhone.trim(),
          GuardianOccupation: optional(values.guardianOccupation),
          GuardianAddress: optional(values.guardianAddress),
          ConcessionType: optional(values.concessionType),
          ConcessionValidTill: toApiDateTime(values.concessionValidTill) ?? undefined,
          TuitionFeeHead: optional(values.tuitionFeeHead),
          AdmissionHead: optional(values.admissionHead),
          AdmissionDiscount: values.admissionDiscount === '' ? undefined : Number(values.admissionDiscount),
          TermsAndConditions: optional(values.termsAndConditions),
        },
        photos: {
          StudentPhoto: values.studentPhoto,
          FatherPhoto: values.fatherPhoto,
          MotherPhoto: values.motherPhoto,
          GuardianPhoto: values.guardianPhoto,
        },
      })
      onSaved()
    } catch (error) {
      if (!applyFieldErrors(error, setError, FIELD_NAMES)) {
        toast.error(error)
      }

      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  })

  const photoField = (name: 'studentPhoto' | 'fatherPhoto' | 'motherPhoto' | 'guardianPhoto', label: string) => (
    <FormField label={label} htmlFor={`student-${name}`} error={errors[name]?.message} hint="PNG, JPG or WEBP, up to 2 MB.">
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <FileInput
            id={`student-${name}`}
            ref={field.ref}
            accept={FILE_RULES.photo.accept}
            onFileChange={field.onChange}
            onBlur={field.onBlur}
            invalid={!!errors[name]}
          />
        )}
      />
    </FormField>
  )

  const select = (name: keyof AdmissionForm, label: string, options: readonly string[], placeholder = 'Select', req = false) => (
    <FormField label={label} htmlFor={`student-${name}`} error={errors[name]?.message} required={req}>
      <Select id={`student-${name}`} invalid={!!errors[name]} {...register(name)}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>
    </FormField>
  )

  const input = (name: keyof AdmissionForm, label: string, props: { req?: boolean; type?: string; hint?: string } = {}) => (
    <FormField label={label} htmlFor={`student-${name}`} error={errors[name]?.message} required={props.req} hint={props.hint}>
      <Input id={`student-${name}`} type={props.type} autoComplete="off" invalid={!!errors[name]} {...register(name)} />
    </FormField>
  )

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormSection title="Admission">
        {choosesInstitute && (
          <FormField label="Institute" htmlFor="student-instituteId" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <Combobox
                  id="student-instituteId"
                  ref={field.ref}
                  options={instituteOptions}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value)
                    // Classes belong to the institute.
                    setValue('classId', '')
                    setValue('section', '')
                  }}
                  onBlur={field.onBlur}
                  loading={institutes.isPending}
                  placeholder="Search institute"
                  invalid={!!errors.instituteId}
                />
              )}
            />
          </FormField>
        )}
        {input('admissionNumber', 'Admission no.', { req: true, hint: lastAdmissionNumber ? `Last used: ${lastAdmissionNumber}` : undefined })}
        {input('rollNumber', 'Roll no.', { hint: lastRollNumber ? `Last used: ${lastRollNumber}` : undefined })}
        {select('admissionSession', 'Session', academicSessions())}
        <FormField label="Class" htmlFor="student-classId" error={errors.classId?.message} required>
          <Controller
            control={control}
            name="classId"
            render={({ field }) => (
              <Combobox
                id="student-classId"
                ref={field.ref}
                options={classOptions}
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  setValue('section', '')
                }}
                onBlur={field.onBlur}
                disabled={!instituteReady}
                loading={instituteReady && classes.isPending}
                placeholder={instituteReady ? 'Search class' : 'Select an institute first'}
                emptyMessage="No classes match"
                invalid={!!errors.classId}
              />
            )}
          />
        </FormField>
        <FormField label="Section" htmlFor="student-section" error={errors.section?.message}>
          <Controller
            control={control}
            name="section"
            render={({ field }) => (
              <Combobox
                id="student-section"
                ref={field.ref}
                options={sectionOptions}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                disabled={classId === undefined}
                loading={classId !== undefined && sections.isPending}
                placeholder={classId === undefined ? 'Select a class first' : 'Search section'}
                emptyMessage={sectionOptions?.length === 0 ? 'This class has no sections.' : 'No sections match'}
                invalid={!!errors.section}
              />
            )}
          />
        </FormField>
        {input('admissionDate', 'Admission date', { req: true, type: 'date' })}
        {photoField('studentPhoto', 'Student photo')}
      </FormSection>

      <FormSection title="Personal">
        {input('firstName', 'First name', { req: true })}
        {input('lastName', 'Last name')}
        {select('gender', 'Gender', GENDERS, 'Select', true)}
        {input('dateOfBirth', 'Date of birth', { req: true, type: 'date' })}
        {select('category', 'Category', STUDENT_CATEGORIES)}
        {select('religion', 'Religion', RELIGIONS)}
        {input('caste', 'Caste')}
        {select('bloodGroup', 'Blood group', BLOOD_GROUPS)}
        {input('height', 'Height')}
        {input('weight', 'Weight')}
        {input('bFormCnic', 'B-Form / CNIC')}
        {input('cardId', 'Card ID')}
      </FormSection>

      <FormSection title="Contact">
        {input('mobileNumber', 'Mobile no.', { req: true, type: 'tel' })}
        {input('whatsappNumber', 'WhatsApp no.', { type: 'tel' })}
        {input('email', 'Email', { type: 'email' })}
      </FormSection>

      <FormSection title="Family & previous school">
        {input('familyNo', 'Family no.')}
        <FormField label="Family head" htmlFor="student-isFamilyHead">
          <Select id="student-isFamilyHead" {...register('isFamilyHead')}>
            <option value="">Select</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </Select>
        </FormField>
        {input('asOnDate', 'As on date', { type: 'date' })}
        {input('refBy', 'Referred by')}
        {input('lastClassAttended', 'Last class attended')}
        <div className="col-span-full">
          <FormField label="Previous school details" htmlFor="student-previousSchoolDetails" error={errors.previousSchoolDetails?.message}>
            <Textarea
              id="student-previousSchoolDetails"
              rows={2}
              invalid={!!errors.previousSchoolDetails}
              {...register('previousSchoolDetails')}
            />
          </FormField>
        </div>
      </FormSection>

      <FormSection title="Parents">
        {input('fatherName', "Father's name")}
        {input('fatherCnic', "Father's CNIC")}
        {input('fatherPhone', "Father's phone", { type: 'tel' })}
        {input('fatherOccupation', "Father's occupation")}
        {photoField('fatherPhoto', "Father's photo")}
        <div className="hidden lg:block" />
        {input('motherName', "Mother's name")}
        {input('motherCnic', "Mother's CNIC")}
        {input('motherPhone', "Mother's phone", { type: 'tel' })}
        {input('motherOccupation', "Mother's occupation")}
        {photoField('motherPhoto', "Mother's photo")}
      </FormSection>

      <FormSection title="Guardian">
        <FormField label="Guardian is" htmlFor="student-guardianType" error={errors.guardianType?.message}>
          <Select
            id="student-guardianType"
            {...register('guardianType', { onChange: (event) => copyParentToGuardian(event.target.value) })}
          >
            {GUARDIAN_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
        </FormField>
        {input('guardianName', 'Guardian name', { req: true })}
        {input('guardianRelation', 'Relation')}
        {input('guardianPhone', 'Guardian phone', { req: true, type: 'tel' })}
        {input('guardianEmail', 'Guardian email', { type: 'email' })}
        {input('guardianOccupation', 'Occupation')}
        <div className="@lg:col-span-2">
          <FormField label="Address" htmlFor="student-guardianAddress" error={errors.guardianAddress?.message}>
            <Textarea id="student-guardianAddress" rows={2} invalid={!!errors.guardianAddress} {...register('guardianAddress')} />
          </FormField>
        </div>
        {photoField('guardianPhoto', "Guardian's photo")}
      </FormSection>

      <FormSection title="Fees">
        {select('concessionType', 'Concession type', CONCESSION_TYPES)}
        {input('concessionValidTill', 'Concession valid till', { type: 'date' })}
        {input('admissionDiscount', 'Admission discount (Rs.)', { type: 'number' })}
        {input('tuitionFeeHead', 'Tuition fee head')}
        {input('admissionHead', 'Admission head')}
        <div className="col-span-full">
          <FormField label="Terms and conditions" htmlFor="student-termsAndConditions" error={errors.termsAndConditions?.message}>
            <Textarea id="student-termsAndConditions" rows={3} invalid={!!errors.termsAndConditions} {...register('termsAndConditions')} />
          </FormField>
        </div>
      </FormSection>

      <StickyActionBar>
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Register student
        </Button>
      </StickyActionBar>
    </form>
  )
}
