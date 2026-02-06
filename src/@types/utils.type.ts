export interface SuccessResponseApi<Data> {
  statusCode: number
  message: string
  data: Data
}

export interface ErrorResponseApi<> {
  statusCode: number
  message: string
  error: string
}
