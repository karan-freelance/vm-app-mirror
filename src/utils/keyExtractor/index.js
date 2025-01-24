const keyExtractor = (item) => {
  return item?.id.toString();
};

export default keyExtractor;
