export type Priority = 'Urgent' | 'High' | 'Medium' | 'Low'
export type Category = 'Education' | 'Work' | 'Personal' | 'Finance' | 'Shopping' | 'Health' | 'Family' | 'Travel' | 'Other'
export type Theme = 'purple' | 'blue' | 'emerald' | 'rose' | 'gold'
export type Appearance = 'dark' | 'light'

export type Task = {
  id: string
  title: string
  category: Category
  priority: Priority
  due: string
  completed: boolean
}
