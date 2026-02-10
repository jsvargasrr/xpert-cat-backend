export interface UserResponseDto {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
}

export interface RegisterUserInputDto {
  email: string;
  password: string;
  name?: string;
}

export interface LoginUserInputDto {
  email: string;
  password: string;
}
