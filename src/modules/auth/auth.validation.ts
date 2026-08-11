import z from 'zod'

const userRegisterSchema = z.object({
  name: z.string(),
  email: z.string(),
  password: z.string(),
})

export type userRegisterType = z.infer<typeof userRegisterSchema>

const userLoginSchema = z.object({
  email: z.string(),
  password: z.string(),
})

export type userLoginType = z.infer<typeof userLoginSchema>

const userUpdateSchema = z.object({
  name: z.string(),
  password: z.string(),
  phone: z.string().optional(),
})

export type userUpdateType = z.infer<typeof userUpdateSchema>
