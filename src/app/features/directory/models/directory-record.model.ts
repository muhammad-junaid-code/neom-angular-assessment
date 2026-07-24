export type Department =
  'Engineering' | 'Sales' | 'Marketing' | 'Finance' | 'Support' | 'Legal' | 'Operations' | 'Design';

export interface DirectoryRecord {
  readonly id: number;
  readonly firstName: string;
  readonly lastName: string;
  readonly fullName: string;
  readonly email: string;
  readonly department: Department;
  readonly searchKey: string;
}
