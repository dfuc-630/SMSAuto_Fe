
import type { SuccessResponseApi } from './utils.type'

export type AuthRegisterResponse = SuccessResponseApi<{
  _id: string
  createdAt: string //IOS 8604
}>

export type AuthLoginResponse = SuccessResponseApi<{
  token: string
  refresh_token: string
}>

export type RefreshTokenReponse = {
  access: string
}
