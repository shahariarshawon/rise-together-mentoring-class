export const otpTemp = (otp: string, expireMins: number) => {
  return `
    <div>
<h2> OTP Verification Template </h2>
<p>Your Verification Code is : </p>
<h3>${otp}</h3>
<p>Your OTP will expire in <strong> ${expireMins} </strong></p>
    </div>
    `;
};
