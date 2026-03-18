declare module 'solarlunar' {
  const solarlunar: {
    solar2lunar: (
      year: number,
      month: number,
      day: number
    ) => {
      lYear: number;
      lMonth: number;
      lDay: number;
      isLeap: boolean;
    };
    lunar2solar?: (
      year: number,
      month: number,
      day: number,
      isLeapMonth?: boolean
    ) => {
      cYear: number;
      cMonth: number;
      cDay: number;
    };
  };

  export default solarlunar;
}

