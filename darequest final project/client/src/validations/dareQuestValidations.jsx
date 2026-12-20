import * as yup from "yup"

export const loginValidationSchema = yup.object({
    email: yup.string()
        .email("Enter a valid email!")
        .required("Email cant be empty!"),

    password: yup.string()
        .required("Password cant be empty!")
})


export const registerValidationSchema = yup.object({
    fullName: yup.string()
        .min(3, "At least 3 characters!")
        .required("Full name cant be empty!"),

    email: yup.string()
        .email("Enter a valid email!")
        .required("Email cant be empty!"),

    password: yup.string()
        .min(8, "Use at least 8 characters!")
        .required("Password cant be empty!"),

    confirmPassword: yup.string()
        .oneOf([yup.ref("password")], "Passwords do not match!")
        .required("Please confirm your password!"),

    location: yup.string()
        .required("Please choose a location!"),

    gender: yup.string()
        .required("Please select a gender!"),

    dateOfBirth: yup.date()
        .max(new Date(), "Date cant be in the future!")
        .required("Date of birth cant be empty!"),

    agreeTerms: yup.boolean()
        .oneOf([true], "You must agree to the terms!")
})


export const forgotValidationSchema = yup.object({
    email: yup.string()
        .email("Enter a valid email!")
        .required("Email cant be empty!")
})


export const resetValidationSchema = yup.object({
    newPassword: yup.string()
        .min(8, "Use at least 8 characters!")
        .required("Password cant be empty!"),

    confirmPassword: yup.string()
        .oneOf([yup.ref("newPassword")], "Passwords do not match!")
        .required("Please confirm your password!")
})


export const profileValidationSchema = yup.object({
    fullName: yup.string()
        .min(3, "At least 3 characters!")
        .required("Full name cant be empty!"),

    email: yup.string()
        .email("Enter a valid email!")
        .required("Email cant be empty!"),

    phone: yup.string()
        .matches(/^\+?[0-9 ]{8,15}$/, "Only digits and spaces!")
})


export const questValidationSchema = yup.object({
    title: yup.string()
        .min(3, "At least 3 characters!")
        .required("Title cant be empty!"),

    category: yup.string()
        .required("Please choose a category!"),

    city: yup.string()
        .required("City cant be empty!"),

    points: yup.number()
        .typeError("Only numbers allowed!")
        .min(50, "50 is the least value!")
        .max(1000, "1000 is the most!")
        .required("Cant be empty!"),

    checkpoint: yup.string()
        .required("Checkpoint cant be empty!"),

    locLat: yup.number()
        .typeError("Only numbers allowed!")
        .min(-90).max(90)
        .required("Cant be empty!"),

    locLng: yup.number()
        .typeError("Only numbers allowed!")
        .min(-180).max(180)
        .required("Cant be empty!"),

    requirement: yup.string()
        .required("Requirement cant be empty!")
})
