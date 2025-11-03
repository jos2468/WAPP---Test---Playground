module.exports = async () => {
  const pid = process.env.SERVER_PID;

  if (!pid) {
    console.warn('No server PID found. Was the server started?');
    return;
  }

  try {
    process.kill(pid);
    console.log(`Server stopped (PID: ${pid})`);
  } catch (err) {
    console.error(`Failed to stop server (PID: ${pid})`, err);
  }
};
