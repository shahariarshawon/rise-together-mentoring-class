import { prisma } from '../../lib/prisma.js'
import { sendEmail } from '../../services/email.service.js'
import { demoTemp } from '../../templates/demoTemp.js'
import { AppError } from '../../utils/AppError.js'
import type { userLoginType, userRegisterType, userUpdateType } from './auth.validation.js'
import httpStatus from 'http-status-codes'

const userRegister = async (data: userRegisterType) => {
  const existingUser = await prisma.users.findUnique({
    where: {
      email: data.email,
    },
  })

  if (existingUser) throw new AppError(httpStatus.CONFLICT, 'User already registered!')

  const user = await prisma.users.create({
    data: {
      name: data.name,
      email: data.email,
      password: data.password,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  })

  return user
}

const userLogin = async (data: userLoginType) => {
  const existedUser = await prisma.users.findFirst({
    where: {
      email: data.email,
    },
    select: {
      id: true,
      name: true,
      email: true,
      password: true,
    },
  })

  if (!existedUser) throw new AppError(httpStatus.NOT_FOUND, 'user not found!')
  if (existedUser.email !== data.email || existedUser.password !== data.password)
    throw new AppError(403, 'Invalid email or password')

  return existedUser
}

const deleteUser = async (id: string) => {
  const user = await prisma.users.findUnique({
    where: {
      id,
    },
  })
  if (!user) throw new AppError(httpStatus.NOT_FOUND, 'user not found!')

  const deletedUser = await prisma.users.delete({
    where: {
      id,
    },
  })
  return deletedUser
}

const updateUser = async (id: string, data: userUpdateType) => {
  const user = await prisma.users.findUnique({
    where: {
      id,
    },
  })
  if (!user) throw new AppError(httpStatus.NOT_FOUND, 'user not found!')

  const updatedUser = await prisma.users.update({
    where: {
      id,
    },
    data: {
      name: data.name,
      password: data.password,
    },
  })
  return updatedUser
}

const getUser = async (id: string) => {
  return await prisma.users.findMany()
}

const sendMail = async () => {
  const name = 'akm zakaria'
  const email = 'akmzakria@gmail.com'

  return sendEmail({
    to: 'akmzakaria.dev@gmail.com',
    subject: 'nothing',
    html: demoTemp(name, email),
  })
}

export const authService = {
  userLogin,
  userRegister,
  deleteUser,
  updateUser,
  getUser,
  sendMail,
}
