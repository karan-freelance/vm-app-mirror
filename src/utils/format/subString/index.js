export default (input, number) => {
  return input.length > number ? `${input.substring(0, number)}...` : input;
};
