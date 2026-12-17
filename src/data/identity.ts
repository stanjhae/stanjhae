export const identity = {
  name: 'Chijindu Stanley Orji',
  availableForWork: true,
  location: 'Dubai, UAE',
  currentProjectId: 'hiitown',
  cvReleaseId: 'send-for-the-cavalry',
  cvReleaseUrl: '',
  callSign: 'stanjhae',
  email: 'stanjhae.orji@gmail.com',
  github: 'https://github.com/stanjhae',
  linkedin: 'https://linkedin.com/in/stanjhae',
  medium: 'https://medium.com/@stanjhae',
};
export function getContactChannel({ id }: { id: 'email' }) {
  return { value: identity[id] };
}
