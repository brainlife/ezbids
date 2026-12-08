#!/usr/bin/env python3

import os
import sys
from pathlib import Path

from pydicom import dcmread
from pydicom.errors import InvalidDicomError

# if pet2bids is installed we use it wherever the PET data live
try:
    # import pypet2bids
    pet2bidsInstalled = True
    from pypet2bids import is_pet
except (ImportError, ModuleNotFoundError):
    pet2bidsInstalled = False
    print("pet2bids is not installed, using dcm2niix on PET directories instead")
    sys.exit(1)

MEG_FIND_MAX_DEPTH = 9


def meg_find_output(meg_ext: str, want_directories: bool) -> str:
    """Same idea as ``find . -maxdepth 9 -type d|f -name '<glob>'`` using pathlib only."""
    root = Path(".")
    lines = []
    for p in root.rglob(meg_ext):
        if want_directories and not p.is_dir():
            continue
        if not want_directories and not p.is_file():
            continue
        rel = p.relative_to(root)
        if len(rel.parts) > MEG_FIND_MAX_DEPTH:
            continue
        rel_s = rel.as_posix()
        # relative_to('.') yields 'foo.txt' or 'a/b', never './foo.txt'
        lines.append("." if rel_s == "." else f"./{rel_s}")
    return "\n".join(lines) + ("\n" if lines else "")


def find_img_data(dir):
    """
    Finds all directories that contain DICOM (or other) raw imaging data.
    Note: dcm2niix recursively searches the given directory and all subdirectories for DICOM data so this function
    only needs to find the top-level directory of the first instance of MRI data.
    If dcm2niix output (NIfTI, JSON files) uploaded instead, ezBIDS has separate process for detecting those files.

    Parameters
    ----------
    dir : string
        root-level directory of uploaded data
    """

    hasImgData = False

    # MRI (raw only)
    for x in sorted(os.listdir(dir)):
        full_path = os.path.join(dir, x)
        if os.path.isdir(full_path):
            for f in sorted(os.listdir(full_path)):
                try:
                    read_file = dcmread(f"{full_path}/{f}")
                except (AttributeError, EOFError, InvalidDicomError, OSError):
                    # Doesn't appear to be DICOM data, so skip
                    read_file = None
                if read_file is not None and read_file.Modality == "MR":
                    mri_dcm_dirs_list.append(full_path)
                    hasImgData = True
                    break

    # Complete search
    if not hasImgData:
        for x in sorted(os.listdir(dir)):
            full_path = os.path.join(dir, x)
            if os.path.isdir(full_path):
                find_img_data(full_path)


# change to input directory
root = sys.argv[1]
os.chdir(root)

print("root: ", root)

mri_dcm_dirs_list = []
pet_ecat_files_list = []
pet_dcm_dirs_list = []
meg_data_list = []

find_img_data(".")

# PET
pet_folders = [
    str(folder)
    for folder in is_pet.pet_folder(Path(root).resolve(), skim=True, njobs=4)
]
pet_folders = [os.path.relpath(x, root) for x in pet_folders if x != ""]
pet_folders = [os.path.join(".", x) for x in pet_folders]

if pet_folders:
    for pet in pet_folders:
        # See if we're dealing ECAT-formatted file(s)
        ecats = [x for x in os.listdir(pet) if x.endswith((".v", ".v.gz"))]
        if len(ecats):
            for ecat in ecats:
                if ecat not in pet_ecat_files_list:
                    pet_ecat_files_list.append(f"{pet}/{ecat}")
        # See if we're dealing with DICOM files
        dcms = [
            x
            for x in os.listdir(pet)
            if not x.endswith((".nii", ".nii.gz", ".v", ".v.gz", ".json", ".tsv"))
        ]
        if len(dcms) and pet not in pet_dcm_dirs_list:
            pet_dcm_dirs_list.append(pet)

# MEG
MEG_extensions = [
    "*.ds",
    "*.fif",
    "*.sqd",
    "*.con",
    "*.raw",
    "*.ave",
    "*.mrk",
    "*.kdf",
    "*.mhd",
    "*.trg",
    "*.chn",
    "*.dat",
]
for meg_ext in MEG_extensions:
    find_cmd = meg_find_output(meg_ext, want_directories=(meg_ext == "*.ds"))
    if find_cmd != "":
        meg_data_list.append(find_cmd)

if len(meg_data_list):
    # TODO - won't this remove different extensions?
    meg_data_list = [
        x for x in meg_data_list[0].split("\n") if x != "" and "hz.ds" not in x
    ]

# Save the MRI, PET, MEG, and NIfTI lists (if they exist) to separate files
with open(f"{root}/dcm2niix.list", "w") as file:
    if len(mri_dcm_dirs_list):
        file.writelines(dcm + "\n" for dcm in mri_dcm_dirs_list)

if len(pet_dcm_dirs_list):
    with open(f"{root}/pet2bids_dcm.list", "w") as file:
        file.writelines(dcm + "\n" for dcm in pet_dcm_dirs_list)

if len(pet_ecat_files_list):
    with open(f"{root}/pet2bids_ecat.list", "w") as file:
        for ecat in pet_ecat_files_list:
            file.write(ecat + "\n")

if len(meg_data_list):
    with open(f"{root}/meg.list", "w") as file:
        file.writelines(meg + "\n" for meg in meg_data_list)
