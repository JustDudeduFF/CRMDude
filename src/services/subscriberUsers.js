import { API } from './FirebaseConfig';

export function fetchSubscriberUsers(partnerId) {
  return API.get(`/subscriber/users?partnerId=${partnerId}`);
}

export function employeeNamesByMobile(users) {
  const names = {};
  for (const user of Object.values(users)) {
    names[user.empmobile] = user.empname;
  }
  return names;
}

export async function loadEmployeeNames(partnerId, setNames) {
  try {
    const response = await fetchSubscriberUsers(partnerId);
    if (response.status === 200) setNames(employeeNamesByMobile(response.data));
  } catch (error) {
    console.log(error);
  }
}
