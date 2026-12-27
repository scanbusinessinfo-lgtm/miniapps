// Единственное место с адресами сервера. При переезде к заказчику меняется только этот файл.
const SB = 'https://roqmejclibyyjlnxshzu.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvcW1lamNsaWJ5eWpsbnhzaHp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxMzQ5OTcsImV4cCI6MjEwMTcxMDk5N30.Y4FhKvSa8b515buVumv3UTzX6mLti1aEmbrL38Jnvuc';
export default { rpc: SB + '/rest/v1/rpc/', upload: SB + '/functions/v1/kovsh-upload', media: SB + '/storage/v1/object/public/kovsh-media/', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } };
