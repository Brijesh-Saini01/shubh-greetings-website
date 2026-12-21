import styled from "styled-components";

// Banner styles
export const Banner = styled.section`
  text-align: center;
  background-color: #fff;
  margin: 0 auto;
`;

export const BannerImage = styled.img`
  max-width: 100%;
  height: auto;
`;

export const BannerTitle = styled.h1``;

export const BannerText = styled.p``;

// Contact form styles
export const FormSection = styled.section`
  padding: 40px 0;
  margin: 0 10px;
`;

export const FormContainer = styled.div`
  max-width: 40%;
  margin: 0 auto;
  padding: 20px;
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0 0 10px rgba(0,0,0,0.1);
  @media (max-width: 768px) {
    max-width: 90%;
  }
`;

export const FormTitle = styled.h2`
  text-align: center;
  margin-bottom: 20px;
`;

export const Label = styled.label`
  display: block;
  font-weight: bold;
`;

export const Input = styled.input`
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-bottom: 1rem;
  resize: vertical;
`;

export const Textarea = styled.textarea`
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-bottom: 1rem;
  resize: vertical;
`;

export const SubmitButton = styled.button`
  padding: 10px 20px;
  background-color: #0dac30;
  border: none;
  color: white;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
`;

// Contact info styles
export const InfoSection = styled.section`
  text-align: center;
  padding: 50px 0;
  background-color: #f7f7f7;
`;

export const InfoTitle = styled.h2`
  margin-bottom: 20px;
`;

export const Address = styled.address`
  font-style: normal;
`;

// Footer styles
export const Footer = styled.footer`
  padding: 20px;
  text-align: center;
  background-color: #333;
  color: white;
`;
