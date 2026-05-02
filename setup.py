"""
Build script for SentioCore Cython modules.
Run: python setup.py build_ext --inplace
"""

from setuptools import setup, Extension
from Cython.Build import cythonize

# List all .pyx files here
extensions = [
    Extension(
        name="sentiocore._core.preprocessor",
        sources=["sentiocore/_core/preprocessor.pyx"],
    ),
    Extension(
        name="sentiocore._core.features",
        sources=["sentiocore/_core/features.pyx"],
    ),
    Extension(
        name="sentiocore._core.inference",
        sources=["sentiocore/_core/inference.pyx"],
    ),
    Extension(
        name="sentiocore._core.entity",
        sources=["sentiocore/_core/entity.pyx"],
    ),
]

setup(
    ext_modules=cythonize(
        extensions,
        compiler_directives={
            'language_level': '3',
            'boundscheck': False,
            'wraparound': False,
        }
    ),
)