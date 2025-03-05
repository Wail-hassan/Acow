import Header from "@/components/Header.tsx";
import Login from '@/components/acow/Login';

const LoginPage = () => {
  
  return (
      <>
        <Header isAdmin={true}/>
        <Login />
      </>
  );
};

export default LoginPage;