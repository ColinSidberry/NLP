# Use Ubuntu 20.04
FROM ubuntu:20.04

# install Python3, pip, any other dependencies
RUN apt-get update && apt-get install -y \
      python3 \
      python3-pip \
      python3-venv \
      # optionally things like git, curl etc if needed
      && rm -rf /var/lib/apt/lists/*

# set working directory
WORKDIR /usr/src/app

# (Optional) copy a requirements.txt if you have one, and install
# COPY requirements.txt .  
# RUN pip3 install --no-cache-dir -r requirements.txt

# default command (could be bash so you can explore manually)
CMD ["bash"]
